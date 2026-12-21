// Which changes of task in the Rosetta Code explorer are pageviews. Every task is shown by the one
// section page, so the counter's script sees one page load however many tasks a reader works
// through, and the explorer counts the rest itself.

import { watch } from 'vue'

// Whether showing `slug` is a pageview of its own. `before` is the task shown until now, null for
// the section itself, and undefined while nothing has been shown: the task a reader arrives at is
// the page load's, and the counter's script records that one when it loads.
export const isPageview = (slug, before) => slug !== null && before !== undefined && slug !== before

// Calls `shown(slug, task, change)` when the explorer starts showing a task, and again whenever the
// task or what is known about it changes. `change.opened` is true when the task itself is new, and
// `change.pageview` when that is the reader going somewhere rather than arriving.
//
// - slug: a getter for the slug shown, or null for the section itself
// - task: a getter or ref for the task the slug names, once the corpus has loaded
export function watchShownTask(slug, task, shown) {
  watch([slug, task], ([now, nowTask], previous) => {
    if (!now) return

    // The first call has no earlier values, and the array standing in for them is empty.
    const before = previous && previous.length > 0 ? previous[0] : undefined

    shown(now, nowTask, { opened: now !== before, pageview: isPageview(now, before) })
  }, { immediate: true })
}
