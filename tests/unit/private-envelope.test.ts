import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  decryptPrivateEnvelope, encryptPrivateEnvelope, validatePrivateEnvelope,
  MAX_ENVELOPE_BYTES, MAX_PLAINTEXT_BYTES,
} from '../../src/lib/private-envelope.mjs'

const metadata = { datasetId: 'synthetic', version: 'v1' }
const plaintext = new TextEncoder().encode(JSON.stringify({ label: 'Synthetic only — नमस्ते', count: 42 }))

test('private envelope roundtrips UTF-8 and authenticates all metadata', async () => {
  const { envelope, keyBase64 } = await encryptPrivateEnvelope(plaintext, metadata)
  assert.deepEqual(await decryptPrivateEnvelope(envelope, keyBase64, metadata), plaintext)
  assert.equal(Buffer.from(keyBase64, 'base64').length, 32)
  assert.equal(Buffer.from(envelope.iv, 'base64').length, 12)
  assert.ok(Object.isFrozen(envelope))
  for (const change of [{ datasetId: 'other' }, { version: 'v2' }, { format: 'other/v1' }]) {
    await assert.rejects(decryptPrivateEnvelope({ ...envelope, ...change }, keyBase64, metadata), /Unable to decrypt/)
  }
  // Even when the expected metadata matches a tampered envelope, the GCM AAD rejects it.
  for (const changed of [{ ...metadata, datasetId: 'other' }, { ...metadata, version: 'v2' }]) {
    await assert.rejects(decryptPrivateEnvelope({ ...envelope, ...changed }, keyBase64, changed), /Unable to decrypt/)
  }
  await assert.rejects(decryptPrivateEnvelope(envelope, keyBase64, { ...metadata, version: 'v2' }), /Unable to decrypt/)
})

test('private envelope rejects wrong keys, changed IVs, and changed ciphertext', async () => {
  const first = await encryptPrivateEnvelope(plaintext, metadata)
  const second = await encryptPrivateEnvelope(plaintext, metadata)
  assert.notEqual(first.keyBase64, second.keyBase64)
  assert.notEqual(first.envelope.iv, second.envelope.iv)
  await assert.rejects(decryptPrivateEnvelope(first.envelope, second.keyBase64, metadata), /Unable to decrypt/)
  for (const field of ['iv', 'ciphertext'] as const) {
    const bytes = Buffer.from(first.envelope[field], 'base64')
    bytes[0] ^= 1
    await assert.rejects(decryptPrivateEnvelope({ ...first.envelope, [field]: bytes.toString('base64') }, first.keyBase64, metadata), /Unable to decrypt/)
  }
})

test('private envelope validates shape and canonical bounded base64 before decoding', async () => {
  const { envelope, keyBase64 } = await encryptPrivateEnvelope(plaintext, metadata)
  for (const malformed of [null, [], {}, { ...envelope, extra: true }, { ...envelope, iv: '' },
    { ...envelope, iv: 'AAAAAAAAAAAAAAA=' }, { ...envelope, ciphertext: 'AAA=' },
    { ...envelope, ciphertext: '*'.repeat(24) }, { ...envelope, ciphertext: 'A'.repeat(MAX_ENVELOPE_BYTES + 4) },
    { ...envelope, ciphertext: 'A'.repeat(22) + 'B=' }]) {
    assert.throws(() => validatePrivateEnvelope(malformed, metadata), /Invalid private artifact/)
  }
  for (const invalidKey of ['', 'AAAA', `${keyBase64.slice(0, -2)}B=`, 'A'.repeat(48)]) {
    await assert.rejects(decryptPrivateEnvelope(envelope, invalidKey, metadata), /Unable to decrypt/)
  }
  assert.throws(() => validatePrivateEnvelope(envelope, { datasetId: '../bad', version: 'v1' }), /Invalid private artifact/)
})

test('private envelope accepts exact plaintext limit and rejects the next byte', async () => {
  const bytes = new Uint8Array(MAX_PLAINTEXT_BYTES)
  bytes[bytes.length - 1] = 127
  const prepared = await encryptPrivateEnvelope(bytes, metadata)
  assert.ok(new TextEncoder().encode(JSON.stringify(prepared.envelope)).length <= MAX_ENVELOPE_BYTES)
  assert.deepEqual(await decryptPrivateEnvelope(prepared.envelope, prepared.keyBase64, metadata), bytes)
  await assert.rejects(encryptPrivateEnvelope(new Uint8Array(MAX_PLAINTEXT_BYTES + 1), metadata), /exceeds limit/)
  const oversized = Buffer.alloc(MAX_PLAINTEXT_BYTES + 17).toString('base64')
  assert.throws(() => validatePrivateEnvelope({ ...prepared.envelope, ciphertext: oversized }, metadata), /Invalid private artifact encoding/)
})

test('private envelope supports empty byte plaintext without weakening authentication', async () => {
  const prepared = await encryptPrivateEnvelope(new Uint8Array(), metadata)
  assert.deepEqual(await decryptPrivateEnvelope(prepared.envelope, prepared.keyBase64, metadata), new Uint8Array())
})
