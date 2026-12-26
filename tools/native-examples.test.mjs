// An example is native exactly when its directory holds a ghul-project.json,
// the ghul-cli project the example tool builds it with for the native target.
// The embedded editor never opens a native example, so one is never also
// marked as running on WebAssembly.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'

import { dataDirectory } from './wasm-capable.js'

const examples = new URL('../examples/', import.meta.url)
const files = readdirSync(dataDirectory).filter(file => file.endsWith('.json'))

const isNative = name => existsSync(new URL(`${name}/ghul-project.json`, examples))

test('an example is marked native exactly when it is a ghul-cli project', () => {
  for (const file of files) {
    const data = JSON.parse(readFileSync(new URL(file, dataDirectory), 'utf8'))

    assert.equal(data.native === true, data.snippet !== true && isNative(data.name), file)
  }
})

test('a native example is not marked as running on WebAssembly', () => {
  for (const file of files) {
    const data = JSON.parse(readFileSync(new URL(file, dataDirectory), 'utf8'))

    if (data.native === true) {
      assert.equal(data.wasm, false, file)
    }
  }
})

// The calling-ghul-from-c page shows each example's C beside its ghūl, and some
// of their manifests.
test('the C and the manifests on the page are the ones the examples build', () => {
  const page = readFileSync(new URL('../src/calling-ghul-from-c.md', import.meta.url), 'utf8')
  const shown = language => [...page.matchAll(new RegExp('```' + language + '\\n([\\s\\S]*?)```', 'g'))].map(match => match[1])
  const names = readdirSync(examples).filter(name => name.startsWith('calling-ghul-'))
  const held = file => names.map(name => readFileSync(new URL(`${name}/${file}`, examples), 'utf8'))

  assert.deepEqual(shown('c').sort(), held('main.c').sort())

  for (const manifest of shown('json')) {
    assert.ok(held('ghul-project.json').includes(manifest), manifest)
  }
})

// A library is compiled for its test and never run, so it has no output to expect.
test('every native example is tested', () => {
  const tests = new URL('../native-example-tests/', import.meta.url)

  for (const name of readdirSync(examples)) {
    if (isNative(name)) {
      const manifest = JSON.parse(readFileSync(new URL(`${name}/ghul-project.json`, examples), 'utf8'))
      const needed = manifest.kind === 'library' ? 'ghul-project.json' : 'run.expected'

      assert.ok(existsSync(new URL(`${name}/${needed}`, tests)), `${name} has no native-example-tests/${name}/${needed}`)
    }
  }
})
