import { test } from 'node:test'
import assert from 'node:assert/strict'
import { umamiEvent, umamiSender } from '../src/.vitepress/theme/umami.js'

test('a path becomes an event named by its family, with its segments as properties', () => {
  assert.deepEqual(umamiEvent('mini-ide-run/docs-code-example/manual/hello-world'),
    { name: 'mini-ide-run', data: { host: 'docs-code-example', mode: 'manual', program: 'hello-world' } })
  assert.deepEqual(umamiEvent('rosetta-more/tag/3'), { name: 'rosetta-more', data: { kind: 'tag', position: '3' } })
  assert.deepEqual(umamiEvent('site-time/1-3m'), { name: 'site-time', data: { band: '1-3m' } })
})

test('the last property takes the remaining segments', () => {
  assert.deepEqual(umamiEvent('mini-ide-result/docs-code-example/not-started/no-worker'),
    { name: 'mini-ide-result', data: { host: 'docs-code-example', outcome: 'not-started/no-worker' } })
})

test('a family with no table entry keeps its segments as one detail', () => {
  assert.deepEqual(umamiEvent('something-new/a/b'), { name: 'something-new', data: { detail: 'a/b' } })
  assert.deepEqual(umamiEvent('repl-open'), { name: 'repl-open', data: {} })
})

function page({ loaded }) {
  const listeners = {}
  const tracked = []
  const win = loaded ? { umami: { track: (...args) => tracked.push(args) } } : {}
  const script = { addEventListener: (type, fn) => { listeners[type] = fn } }
  const doc = { getElementById: id => (id === 'umami-script' ? script : null) }

  return { win, doc, tracked, listeners }
}

test('events and pageviews are delivered as the tracker expects', () => {
  const { win, doc, tracked } = page({ loaded: true })
  const send = umamiSender(win, doc)

  send({ path: 'code-copy/hello-world', event: true })
  send({ path: '/language/' })

  assert.deepEqual(tracked[0], ['code-copy', { example: 'hello-world' }])
  assert.deepEqual(tracked[1][0]({ url: '/', title: 't' }), { url: '/language/', title: 't' })
})

test('what is sent before the script loads waits for it, and is dropped if it fails', () => {
  const early = page({ loaded: false })
  const send = umamiSender(early.win, early.doc)

  send({ path: 'outbound/github', event: true })
  early.win.umami = { track: (...args) => early.tracked.push(args) }
  early.listeners.load()
  assert.equal(early.tracked.length, 1)

  const failed = page({ loaded: false })
  const lost = umamiSender(failed.win, failed.doc)

  lost({ path: 'outbound/github', event: true })
  failed.listeners.error()
  lost({ path: 'outbound/nuget', event: true })
  assert.equal(failed.tracked.length, 0)
})
