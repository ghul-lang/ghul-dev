// A visit whose referrer is on the junk list is not counted, and every other
// visit is.

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { JUNK_REFERRERS, countingGuard, isJunkReferrer } from '../src/.vitepress/theme/junk-referrers.js'

const CASES = [
  ['https://aocr.org/', true],
  ['https://www.aocr.org/', true],
  ['https://www.aocr.org/some/page?q=1', true],
  ['https://WWW.AOCR.ORG/', true],
  ['https://notaocr.org/', false],
  ['https://aocr.org.example.com/', false],
  ['https://example.com/aocr.org', false],
  ['https://example.com/?from=https://www.aocr.org/', false],
  ['https://ghul.dev/', false],
  ['', false],
  ['aocr.org', false],
  ['https://', false],
  ['not a url', false],
]

test('a listed host and its subdomains are junk, and nothing else is', () => {
  for (const [referrer, junk] of CASES) assert.equal(isJunkReferrer(referrer, JUNK_REFERRERS), junk, referrer)
})

// The script as the page runs it, with only the page's own globals.
function guarded(referrer, webdriver = false) {
  const window = {}

  new Function('window', 'document', 'navigator', countingGuard())(window, { referrer }, { webdriver })

  return window.goatcounter?.no_onload === true
}

test('the inline script stops the counter\'s own pageview for the same visits', () => {
  for (const [referrer, junk] of CASES) assert.equal(guarded(referrer), junk, referrer)
})

test('the inline script still stops it for an automated browser', () => {
  assert.equal(guarded('', true), true)
  assert.equal(guarded('https://ghul.dev/', true), true)
})
