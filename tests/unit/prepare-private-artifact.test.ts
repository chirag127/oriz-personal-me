import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { preparePrivateArtifact, parseArgs, REPO_ROOT } from '../../scripts/prepare-private-artifact.mjs'
import { decryptPrivateEnvelope, MAX_PLAINTEXT_BYTES } from '../../src/lib/private-envelope.mjs'

function windowsAcl(path: string, command: string) {
  const result = spawnSync(join(process.env.SystemRoot!, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
    ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(`
      $ErrorActionPreference = 'Stop'
      $path = $env:ORIZ_TEST_ACL_PATH
      $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User
      ${command}
    `, 'utf16le').toString('base64')],
    { env: { ...process.env, ORIZ_TEST_ACL_PATH: path }, encoding: 'utf8', timeout: 10_000 })
  assert.equal(result.status, 0, result.stderr || result.error?.message)
  return result.stdout.trim()
}

function restrictWindowsDirectory(path: string) {
  windowsAcl(path, `
    $acl = New-Object System.Security.AccessControl.DirectorySecurity
    $acl.SetOwner($sid)
    $acl.SetAccessRuleProtection($true, $false)
    $acl.AddAccessRule([System.Security.AccessControl.FileSystemAccessRule]::new(
      $sid, 'FullControl', 'ContainerInherit, ObjectInherit', 'None', 'Allow'))
    [System.IO.Directory]::SetAccessControl($path, $acl)
  `)
}

async function fixture(content = '{"synthetic":true,"label":"नमस्ते"}') {
  const directory = await mkdtemp(join(tmpdir(), 'private-artifact-test-'))
  const input = join(directory, 'input.json')
  const outputDir = join(directory, 'output')
  await mkdir(outputDir)
  if (process.platform === 'win32') restrictWindowsDirectory(outputDir)
  await writeFile(input, content)
  return { directory, input, outputDir, datasetId: 'synthetic', version: 'v1' }
}

function argumentsFor(options: { input: string; outputDir: string; datasetId: string; version: string }) {
  return ['--input', options.input, '--output-dir', options.outputDir,
    '--dataset', options.datasetId, '--version', options.version]
}

test('preparer separates ciphertext from private grants and preserves the source', async () => {
  const options = await fixture()
  try {
    const original = await readFile(options.input)
    const files = await preparePrivateArtifact(options)
    const ciphertext = await readFile(files.ciphertextFile, 'utf8')
    const envelope = JSON.parse(ciphertext)
    const grant = JSON.parse(await readFile(files.grantFile, 'utf8'))
    assert.deepEqual(Object.keys(envelope).sort(), ['ciphertext', 'datasetId', 'format', 'iv', 'version'])
    assert.equal(ciphertext.includes(grant.key), false)
    assert.equal(ciphertext.includes('synthetic\":true'), false)
    assert.match(grant.artifactPath, /^\/private-artifacts\/[a-f0-9-]{36}\.json$/)
    assert.equal(files.ciphertextFile, join(options.outputDir, 'ciphertext', grant.artifactPath.split('/').at(-1)!))
    assert.equal(files.grantFile, join(options.outputDir, 'private-grants', 'synthetic', 'v1.json'))
    assert.deepEqual(Buffer.from(await decryptPrivateEnvelope(envelope, grant.key, options)), original)
    assert.deepEqual(await readFile(options.input), original)

    const later = await preparePrivateArtifact({ ...options, version: 'v2' })
    const secondGrant = JSON.parse(await readFile(later.grantFile, 'utf8'))
    assert.notEqual(secondGrant.key, grant.key)
    assert.notEqual(secondGrant.artifactPath, grant.artifactPath)
  } finally {
    await rm(options.directory, { recursive: true, force: true })
  }
})

test('preparer refuses to overwrite an existing version and leaves all original files intact', async () => {
  const options = await fixture()
  try {
    const files = await preparePrivateArtifact(options)
    const before = await Promise.all([readFile(files.ciphertextFile), readFile(files.grantFile), readFile(options.input)])
    await assert.rejects(preparePrivateArtifact(options), { code: 'EEXIST' })
    const after = await Promise.all([readFile(files.ciphertextFile), readFile(files.grantFile), readFile(options.input)])
    assert.deepEqual(after, before)
    assert.deepEqual(await readdir(join(options.outputDir, 'ciphertext')), [files.ciphertextFile.split(/[\\/]/).at(-1)])
  } finally {
    await rm(options.directory, { recursive: true, force: true })
  }
})

test('preparer requires explicit external paths and rejects malformed or oversized input', async () => {
  const options = await fixture()
  try {
    assert.throws(() => parseArgs([]), /Explicit absolute external paths/)
    assert.throws(() => parseArgs([...argumentsFor(options), '--upload', 'yes']), /Invalid preparer arguments/)
    assert.throws(() => parseArgs([...argumentsFor(options), '--version', 'v2']), /Invalid preparer arguments/)
    assert.throws(() => parseArgs(argumentsFor({ ...options, version: '../v1' })), /safe dataset\/version/)
    await assert.rejects(preparePrivateArtifact({ ...options, input: join(REPO_ROOT, 'package.json') }), /outside the repository/)
    await assert.rejects(preparePrivateArtifact({ ...options, outputDir: REPO_ROOT }), /outside the repository/)
    await assert.rejects(preparePrivateArtifact({ ...options, input: options.outputDir }), /Invalid input size or type/)
    for (const contents of [Buffer.from('{broken'), Buffer.from([0xff, 0xfe]), Buffer.alloc(MAX_PLAINTEXT_BYTES + 1, 32)]) {
      await writeFile(options.input, contents)
      await assert.rejects(preparePrivateArtifact(options), /valid UTF-8 JSON|Invalid input size/)
      assert.deepEqual(await readFile(options.input), contents)
      assert.deepEqual(await readdir(options.outputDir), [])
    }
  } finally {
    await rm(options.directory, { recursive: true, force: true })
  }
})

test('Windows preparer rejects broad output and nested ACLs before creating grant material',
  { skip: process.platform !== 'win32' }, async () => {
    const options = await fixture()
    try {
      const original = await readFile(options.input)
      const broaden = (path: string) => windowsAcl(path, `
        $acl = [System.IO.Directory]::GetAccessControl($path)
        $everyone = [System.Security.Principal.SecurityIdentifier]::new('S-1-1-0')
        $acl.AddAccessRule([System.Security.AccessControl.FileSystemAccessRule]::new(
          $everyone, 'ReadAndExecute', 'ContainerInherit, ObjectInherit', 'None', 'Allow'))
        [System.IO.Directory]::SetAccessControl($path, $acl)
      `)
      broaden(options.outputDir)
      await assert.rejects(preparePrivateArtifact(options), /Unsafe Windows output ACL/)
      assert.deepEqual(await readdir(options.outputDir), [])
      restrictWindowsDirectory(options.outputDir)
      const nested = join(options.outputDir, 'private-grants', options.datasetId)
      await mkdir(nested, { recursive: true })
      broaden(nested)
      await assert.rejects(preparePrivateArtifact(options), /Unsafe Windows output ACL/)
      assert.deepEqual(await readdir(nested), [])
      assert.deepEqual(await readdir(join(options.outputDir, 'ciphertext')), [])
      assert.deepEqual(await readFile(options.input), original)
    } finally {
      await rm(options.directory, { recursive: true, force: true })
    }
  })

test('Windows grants inherit restricted ACLs from the verified output directory',
  { skip: process.platform !== 'win32' }, async () => {
    const options = await fixture()
    try {
      const files = await preparePrivateArtifact(options)
      const principals = windowsAcl(files.grantFile, `
        $acl = [System.IO.File]::GetAccessControl($path)
        if ($acl.GetOwner([System.Security.Principal.SecurityIdentifier]).Value -ne $sid.Value) { throw 'owner' }
        $rules = @($acl.GetAccessRules($true, $true, [System.Security.Principal.SecurityIdentifier]))
        if ($rules.Count -ne 1 -or -not $rules[0].IsInherited -or
            $rules[0].IdentityReference.Value -ne $sid.Value -or
            $rules[0].AccessControlType -ne 'Allow' -or
            $rules[0].FileSystemRights -ne 'FullControl') { throw 'unsafe grant ACL' }
        Write-Output 'private'
      `)
      assert.equal(principals, 'private')
    } finally {
      await rm(options.directory, { recursive: true, force: true })
    }
  })

test('preparer CLI prints only fixed status messages on success and failure', async () => {
  const options = await fixture('{"syntheticSecret":"SYNTHETIC_NEVER_LOG"}')
  try {
    const script = join(REPO_ROOT, 'scripts', 'prepare-private-artifact.mjs')
    const success = spawnSync(process.execPath, [script, ...argumentsFor(options)], { encoding: 'utf8' })
    assert.equal(success.status, 0)
    assert.equal(success.stdout.trim(), 'Prepared ciphertext and separate private grant material. Nothing was published.')
    assert.equal(success.stderr, '')
    const grant = JSON.parse(await readFile(join(options.outputDir, 'private-grants', 'synthetic', 'v1.json'), 'utf8'))
    assert.equal(success.stdout.includes(grant.key), false)
    const failure = spawnSync(process.execPath, [script, ...argumentsFor(options)], { encoding: 'utf8' })
    assert.equal(failure.status, 1)
    assert.equal(failure.stdout, '')
    assert.equal(failure.stderr.trim(), 'Private artifact preparation failed. Check explicit external paths, private Windows output ACLs, valid bounded JSON, and an unused version.')
  } finally {
    await rm(options.directory, { recursive: true, force: true })
  }
})
