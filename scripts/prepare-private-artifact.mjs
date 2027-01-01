#!/usr/bin/env node
import { mkdir, open, realpath, lstat, unlink } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { encryptPrivateEnvelope, MAX_PLAINTEXT_BYTES } from '../src/lib/private-envelope.mjs'

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function inside(path, root) {
  const part = relative(root, path)
  return part === '' || (!part.startsWith(`..${sep}`) && part !== '..' && !isAbsolute(part))
}

/** All paths must be explicit; the output directory must already exist outside the repository. */
export function parseArgs(argv) {
  const options = {}
  const flags = new Map([['--input', 'input'], ['--output-dir', 'outputDir'],
    ['--dataset', 'datasetId'], ['--version', 'version']])
  for (let index = 0; index < argv.length; index += 2) {
    const name = flags.get(argv[index])
    const value = argv[index + 1]
    if (!name || Object.hasOwn(options, name) || !value || value.startsWith('--')) {
      throw new Error('Invalid preparer arguments')
    }
    options[name] = value
  }
  if (Object.keys(options).length !== flags.size || !isAbsolute(options.input) || !isAbsolute(options.outputDir) ||
      !/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(options.datasetId) ||
      !/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(options.version)) {
    throw new Error('Explicit absolute external paths and safe dataset/version identifiers are required')
  }
  return options
}

const runFile = promisify(execFile)

// Inspect security descriptors through the maintained Windows/.NET ACL API, not
// chmod (which does not restrict Windows access). Never repair an existing ACL:
// the caller must provision a protected external output root before using it.
const verifyWindowsAcl = `
$ErrorActionPreference = 'Stop'
try {
  $path = $env:ORIZ_GRANT_ACL_PATH
  $kind = $env:ORIZ_GRANT_ACL_KIND
  $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User
  $allowed = @($sid.Value, 'S-1-5-18', 'S-1-5-32-544')
  if ($kind -eq 'file') {
    $acl = [System.IO.File]::GetAccessControl($path)
  } else {
    $acl = [System.IO.Directory]::GetAccessControl($path)
  }
  if ($acl.GetOwner([System.Security.Principal.SecurityIdentifier]).Value -ne $sid.Value) { throw 'owner' }
  if ($kind -eq 'root' -and -not $acl.AreAccessRulesProtected) { throw 'inheritance' }
  $full = [System.Security.AccessControl.FileSystemRights]::FullControl
  $inherit = [System.Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit'
  $currentAccess = $false
  foreach ($rule in $acl.GetAccessRules($true, $true, [System.Security.Principal.SecurityIdentifier])) {
    if ($rule.AccessControlType -eq [System.Security.AccessControl.AccessControlType]::Allow) {
      if ($allowed -notcontains $rule.IdentityReference.Value) { throw 'principal' }
      if ($rule.IdentityReference.Value -eq $sid.Value -and
          ($rule.FileSystemRights -band $full) -eq $full -and
          $rule.PropagationFlags -eq [System.Security.AccessControl.PropagationFlags]::None -and
          ($kind -eq 'file' -or ($rule.InheritanceFlags -band $inherit) -eq $inherit)) {
        $currentAccess = $true
      }
    }
  }
  if (-not $currentAccess) { throw 'access' }
  exit 0
} catch { exit 1 }
`

async function requirePrivateWindowsAcl(path, kind) {
  if (process.platform !== 'win32') return
  try {
    await runFile(join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
      ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(verifyWindowsAcl, 'utf16le').toString('base64')],
      { env: { ...process.env, ORIZ_GRANT_ACL_PATH: path, ORIZ_GRANT_ACL_KIND: kind }, windowsHide: true, timeout: 10_000 })
  } catch {
    throw new Error('Unsafe Windows output ACL: require a protected, current-user-owned output root with private inheritable access')
  }
}

async function directory(parent, name) {
  const path = join(parent, name)
  try {
    await mkdir(path, { mode: 0o700 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  const stat = await lstat(path)
  if (!stat.isDirectory() || stat.isSymbolicLink() || await realpath(path) !== path) {
    throw new Error('Unsafe output directory')
  }
  await requirePrivateWindowsAcl(path, 'directory')
  return path
}

async function readPlaintext(path) {
  const file = await open(path, 'r')
  try {
    const stat = await file.stat()
    if (!stat.isFile() || stat.size > MAX_PLAINTEXT_BYTES) throw new Error('Invalid input size or type')
    // One extra byte detects growth without an unbounded readFile allocation.
    const bytes = Buffer.alloc(stat.size + 1)
    let length = 0
    while (length < bytes.length) {
      const { bytesRead } = await file.read(bytes, length, bytes.length - length, null)
      if (!bytesRead) break
      length += bytesRead
    }
    if (length > stat.size) {
      bytes.fill(0)
      throw new Error('Input changed while reading')
    }
    try {
      JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)))
    } catch {
      bytes.fill(0)
      throw new Error('Input must contain valid UTF-8 JSON')
    }
    return bytes.subarray(0, length)
  } finally {
    await file.close()
  }
}

/** Offline only. No publication or grants are applied; return paths, never key material. */
export async function preparePrivateArtifact(options) {
  const { input, outputDir, datasetId, version } = parseArgs([
    '--input', options.input, '--output-dir', options.outputDir,
    '--dataset', options.datasetId, '--version', options.version,
  ])
  const root = await realpath(REPO_ROOT)
  const [source, destination] = await Promise.all([realpath(input), realpath(outputDir)])
  if (inside(resolve(input), root) || inside(source, root) ||
      inside(resolve(outputDir), root) || inside(destination, root)) {
    throw new Error('Input and output must be outside the repository')
  }
  if (!(await lstat(destination)).isDirectory()) throw new Error('Output must be an existing directory')
  await requirePrivateWindowsAcl(destination, 'root')
  const plaintext = await readPlaintext(source)
  const created = []
  try {
    const ciphertextDir = await directory(destination, 'ciphertext')
    const privateDir = await directory(destination, 'private-grants')
    const datasetDir = await directory(privateDir, datasetId)
    const grantFile = join(datasetDir, `${version}.json`)
    // Reserve the version before generating anything; never overwrite or reuse a prepared version.
    const grantHandle = await open(grantFile, 'wx', 0o600)
    created.push(grantFile)
    try {
      await requirePrivateWindowsAcl(grantFile, 'file')
      const { envelope, keyBase64 } = await encryptPrivateEnvelope(plaintext, { datasetId, version })
      const name = `${randomUUID()}.json`
      const artifactPath = `/private-artifacts/${name}`
      const ciphertextFile = join(ciphertextDir, name)
      const ciphertextHandle = await open(ciphertextFile, 'wx', 0o600)
      created.push(ciphertextFile)
      try {
        await ciphertextHandle.writeFile(`${JSON.stringify(envelope)}\n`, 'utf8')
      } finally {
        await ciphertextHandle.close()
      }
      await grantHandle.writeFile(`${JSON.stringify({ datasetId, version, artifactPath, key: keyBase64 })}\n`, 'utf8')
      return { ciphertextFile, grantFile }
    } finally {
      await grantHandle.close()
    }
  } catch (error) {
    // Only files exclusively created by this invocation are eligible for cleanup.
    await Promise.all(created.map((path) => unlink(path)))
    throw error
  } finally {
    plaintext.fill(0)
  }
}

export async function main(argv = process.argv.slice(2)) {
  try {
    await preparePrivateArtifact(parseArgs(argv))
    console.log('Prepared ciphertext and separate private grant material. Nothing was published.')
    return 0
  } catch {
    console.error('Private artifact preparation failed. Check explicit external paths, private Windows output ACLs, valid bounded JSON, and an unused version.')
    return 1
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main()
}
