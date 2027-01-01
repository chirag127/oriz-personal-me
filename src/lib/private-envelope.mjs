export const PRIVATE_ENVELOPE_FORMAT = 'oriz-private/v1'
export const MAX_PLAINTEXT_BYTES = 1024 * 1024
const MAX_CIPHERTEXT_BYTES = MAX_PLAINTEXT_BYTES + 16
const MAX_CIPHERTEXT_BASE64 = 4 * Math.ceil(MAX_CIPHERTEXT_BYTES / 3)
export const MAX_ENVELOPE_BYTES = MAX_CIPHERTEXT_BASE64 + 1024

/** @typedef {{datasetId: string, version: string}} PrivateMetadata */
/** @typedef {{format: 'oriz-private/v1', datasetId: string, version: string, iv: string, ciphertext: string}} PrivateEnvelope */

/** @param {unknown} value @returns {value is string} */
function identifier(value) {
  return typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(value)
}

/** @param {PrivateMetadata} metadata */
function validateMetadata(metadata) {
  if (!metadata || !identifier(metadata.datasetId) || !identifier(metadata.version)) {
    throw new Error('Invalid private artifact metadata')
  }
}

/** @param {Uint8Array} bytes */
function encodeBase64(bytes) {
  const chunks = []
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)))
  }
  return btoa(chunks.join(''))
}

/** @param {unknown} value @param {number} min @param {number} max @returns {asserts value is string} */
function validateBase64(value, min, max) {
  if (typeof value !== 'string' || value.length % 4 !== 0 ||
      value.length > 4 * Math.ceil(max / 3) || !/^[A-Za-z0-9+/]*={0,2}$/.test(value)) {
    throw new Error('Invalid private artifact encoding')
  }
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0
  const size = value.length / 4 * 3 - padding
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const last = alphabet.indexOf(value[value.length - padding - 1])
  if (size < min || size > max || (padding === 2 && (last & 15) !== 0) ||
      (padding === 1 && (last & 3) !== 0)) {
    throw new Error('Invalid private artifact encoding')
  }
}

/** @param {string} value */
function decodeBase64(value) {
  const binary = atob(value)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

/** Validate before decoding or allocating ciphertext. @param {unknown} value @param {PrivateMetadata} expected @returns {Readonly<PrivateEnvelope>} */
export function validatePrivateEnvelope(value, expected) {
  validateMetadata(expected)
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid private artifact envelope')
  }
  const envelope = /** @type {PrivateEnvelope} */ (value)
  const fields = ['format', 'datasetId', 'version', 'iv', 'ciphertext']
  if (Object.keys(value).length !== fields.length || !fields.every((field) => Object.hasOwn(value, field)) ||
      envelope.format !== PRIVATE_ENVELOPE_FORMAT || envelope.datasetId !== expected.datasetId ||
      envelope.version !== expected.version) {
    throw new Error('Invalid private artifact envelope')
  }
  validateBase64(envelope.iv, 12, 12)
  validateBase64(envelope.ciphertext, 16, MAX_CIPHERTEXT_BYTES)
  return Object.freeze({ format: PRIVATE_ENVELOPE_FORMAT, datasetId: envelope.datasetId,
    version: envelope.version, iv: envelope.iv, ciphertext: envelope.ciphertext })
}

/** @param {PrivateMetadata} metadata */
function additionalData(metadata) {
  return new TextEncoder().encode(JSON.stringify([PRIVATE_ENVELOPE_FORMAT, metadata.datasetId, metadata.version]))
}

/** A fresh key is generated for every immutable version. @param {Uint8Array} plaintext @param {PrivateMetadata} metadata @returns {Promise<{envelope: Readonly<PrivateEnvelope>, keyBase64: string}>} */
export async function encryptPrivateEnvelope(plaintext, metadata) {
  validateMetadata(metadata)
  const { datasetId, version } = metadata
  if (!(plaintext instanceof Uint8Array) || plaintext.byteLength > MAX_PLAINTEXT_BYTES) {
    throw new Error('Private artifact plaintext exceeds limit or has invalid type')
  }
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv,
    additionalData: additionalData({ datasetId, version }), tagLength: 128 }, key, plaintext)
  const rawKey = new Uint8Array(await crypto.subtle.exportKey('raw', key))
  try {
    return { envelope: Object.freeze({ format: PRIVATE_ENVELOPE_FORMAT, datasetId, version,
      iv: encodeBase64(iv), ciphertext: encodeBase64(new Uint8Array(ciphertext)) }), keyBase64: encodeBase64(rawKey) }
  } finally {
    rawKey.fill(0)
  }
}

/** @param {unknown} value @param {string} keyBase64 @param {PrivateMetadata} expected @returns {Promise<Uint8Array>} */
export async function decryptPrivateEnvelope(value, keyBase64, expected) {
  try {
    const envelope = validatePrivateEnvelope(value, expected)
    validateBase64(keyBase64, 32, 32)
    const rawKey = decodeBase64(keyBase64)
    let key
    try {
      key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt'])
    } finally {
      rawKey.fill(0)
    }
    const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decodeBase64(envelope.iv),
      additionalData: additionalData(envelope), tagLength: 128 }, key, decodeBase64(envelope.ciphertext))
    return new Uint8Array(plaintext)
  } catch {
    // Neither cryptographic details nor caller-controlled values belong in UI/log errors.
    throw new Error('Unable to decrypt private artifact')
  }
}
