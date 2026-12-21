// The Rosetta Code explorer counts a pageview each time a reader moves to another task, and leaves
// the task a reader arrived at to the counter's own page-load count. Counting the arrival as well
// recorded it twice whenever the counter's script had loaded before the explorer started, which
// is about four arrivals in ten. These drive the explorer's watch through Vue's own scheduler, the
// way the page does, with the slug set before the watch starts and the task known only once the
// corpus has loaded.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ref, computed, nextTick } from 'vue'

import { isPageview, watchShownTask } from '../src/.vitepress/theme/rosetta-count.js'

function explorer(arrivedAt) {
  const slug = ref(arrivedAt)
  const loaded = ref(false)
  const task = computed(() => (loaded.value && slug.value ? { slug: slug.value } : null))
  const pageviews = []
  const opened = []

  watchShownTask(() => slug.value, task, (now, _task, change) => {
    if (change.pageview) pageviews.push(now)
    if (change.opened) opened.push(now)
  })

  return {
    pageviews,
    opened,
    async load() { loaded.value = true; await nextTick() },
    async show(next) { slug.value = next; await nextTick() },
  }
}

test('arriving at a task page leaves the pageview to the page load', async () => {
  const page = explorer('100-doors')

  await page.load()

  assert.deepEqual(page.pageviews, [])
  assert.deepEqual(page.opened, ['100-doors'])
})

test('a task chosen in the explorer after arriving at the section is a pageview', async () => {
  const page = explorer(null)

  await page.load()
  await page.show('100-doors')

  assert.deepEqual(page.pageviews, ['100-doors'])
})

test('a move from one task to another is a pageview', async () => {
  const page = explorer('100-doors')

  await page.load()
  await page.show('url-encoding')

  assert.deepEqual(page.pageviews, ['url-encoding'])
  assert.deepEqual(page.opened, ['100-doors', 'url-encoding'])
})

test('back and forward between tasks and the section count each task shown again, once', async () => {
  const page = explorer(null)

  await page.load()
  await page.show('100-doors')
  await page.show('url-encoding')
  await page.show('100-doors')   // back
  await page.show(null)          // back to the section
  await page.show('100-doors')   // forward

  assert.deepEqual(page.pageviews, ['100-doors', 'url-encoding', '100-doors', '100-doors'])
})

test('the task becoming known after its slug is not another pageview', async () => {
  const page = explorer(null)

  await page.show('100-doors')
  await page.load()

  assert.deepEqual(page.pageviews, ['100-doors'])
})

test('isPageview', () => {
  assert.equal(isPageview('a', undefined), false)
  assert.equal(isPageview('a', null), true)
  assert.equal(isPageview('a', 'b'), true)
  assert.equal(isPageview('a', 'a'), false)
  assert.equal(isPageview(null, 'a'), false)
})
