import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

// Exercise the actual contact handler with a synthetic form and a captured location;
// no mail client or network is involved.
function contactHandler(values: Record<string, string>) {
  const source = readFileSync(new URL('../../src/pages/connect/contact.astro', import.meta.url), 'utf8')
  const script = source.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1]
  assert.ok(script)
  const javascript = ts.transpileModule(script.replace("import { SITE } from '~/lib/site'", ''), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText
  let submit: ((event: { preventDefault: () => void }) => void) | undefined
  let prevented = false
  const fields = { disabled: true }
  const status = { textContent: '' }
  const form = {
    addEventListener(type: string, callback: typeof submit) {
      assert.equal(type, 'submit')
      assert.equal(fields.disabled, true, 'handler must be attached before controls are enabled')
      submit = callback
    },
  }
  const location = { href: '' }
  class FormDataStub {
    constructor(actual: unknown) { assert.equal(actual, form) }
    get(key: string) { return values[key] ?? null }
  }
  runInNewContext(javascript, {
    document: { getElementById: (id: string) => ({ 'contact-form': form, 'contact-fields': fields, 'contact-status': status } as Record<string, unknown>)[id] },
    SITE: { email: 'owner@example.test' },
    FormData: FormDataStub,
    window: { location },
    encodeURIComponent,
  })
  assert.equal(fields.disabled, false)
  assert.ok(submit)
  submit({ preventDefault: () => { prevented = true } })
  assert.equal(prevented, true)
  return { location, status }
}

test('contact drafts encode private input only into a mailto URL', () => {
  const { location, status } = contactHandler({ name: '  A & B  ', email: 'sender@example.test', message: 'First line\nSecond & third?' })
  const url = new URL(location.href)
  assert.equal(url.protocol, 'mailto:')
  assert.equal(url.pathname, 'owner@example.test')
  assert.equal(url.searchParams.get('subject'), 'Message from A & B via chirag127.com')
  assert.equal(url.searchParams.get('body'), 'First line\nSecond & third?\n\n— A & B\nsender@example.test')
  assert.match(status.textContent, /direct email link/)
})

test('contact rejects whitespace rather than opening a draft', () => {
  const { location, status } = contactHandler({ name: 'Name', email: 'sender@example.test', message: '  \n ' })
  assert.equal(location.href, '')
  assert.match(status.textContent, /Fill in/)
})
