// Counting what a reader does on the site.
//
// One event is one path, because the counter has no properties: everything an
// event says has to be in its path, and the first segment is the family a report
// groups on. Paths stay low-cardinality on purpose, and nothing a reader typed,
// no example source and no message from the compiler ever reaches one.
//
// Counting never matters. Every call is safe during the static build, where
// there is no window at all, when the counter did not load, which includes every
// local build, and when the reader has opted out.

import { pageTimer } from './time-on-page.js'
import { reachTracker, partOf, isInSite } from './reach.js'
import { umamiSender } from './umami.js'
import { JUNK_REFERRERS, isJunkReferrer } from './junk-referrers.js'

// Four ways to not be counted. Two are the reader's rather than ours.
//
// `skipgc` is the counter's own opt-out, set by visiting #toggle-goatcounter, and
// count.js honours it by itself; reading it here only avoids the call.
//
// `?notrack` on the URL is for tests that drive a real browser against the real
// site and would otherwise count themselves.
//
// An automated browser is not a reader: `navigator.webdriver` is set in a
// browser that is being driven rather than used, and never in one a person is
// sitting at, so what it does is not counted at all. A driver that clears the
// flag gets around this, as it gets around every such check; this only keeps
// the default headless browsers out of the figures.
//
// A crawler that hides that is not a reader either, and one that names the same
// junk referrer on every page is known by it: see junk-referrers.js.
//
// The initial pageview is the counter's own business, and for these last two it
// is told not to count it in config.mts.
export function suppressed() {
  if (typeof window === 'undefined') return true

  if (typeof navigator !== 'undefined' && navigator.webdriver) return true

  if (isJunkReferrer(document.referrer, JUNK_REFERRERS)) return true

  try {
    if (new URLSearchParams(location.search).has('notrack')) return true
  } catch {
    return true
  }

  try {
    return localStorage.getItem('skipgc') === 't'
  } catch {
    // Storage can throw rather than answer, in a private window or with site
    // data blocked. Not being able to read the opt-out is not consent to count.
    return true
  }
}

// Events sent before the counter's script has loaded, which is common early in a
// page load: the script is fetched asynchronously, and a page can know what it
// is showing first. They are held until the script's element reports that it
// has loaded or failed, then sent or dropped, so a counter that never arrives -
// blocked by an extension, say - leaves nothing waiting. The cap bounds what one
// page can hold before then.
const HELD_LIMIT = 20

let held: { path: string, title: string }[] | null = null

// Whether the script has settled. Its element fires load or error once, so once
// it has, an event that still finds no counter is dropped at once rather than
// held for an element that will fire nothing more.
let counter: 'pending' | 'waiting' | 'settled' = 'pending'

function send(path: string, title: string) {
  try {
    ;(window as any).goatcounter?.count?.({ path, title, event: true })
  } catch {
    // A counter that fails is not a reason for the page to.
  }
}

function hold(path: string, title: string) {
  if (counter === 'settled') return

  if (held) {
    if (held.length < HELD_LIMIT) held.push({ path, title })

    return
  }

  const script = document.querySelector<HTMLScriptElement>('script[data-goatcounter]')

  if (!script) return

  held = [{ path, title }]
  counter = 'waiting'

  const settle = (loaded: boolean) => {
    const waiting = held ?? []

    held = null
    counter = 'settled'

    if (loaded) for (const event of waiting) send(event.path, event.title)
  }

  script.addEventListener('load', () => settle(true), { once: true })
  script.addEventListener('error', () => settle(false), { once: true })
}

// The Umami trial's counter gets everything GoatCounter gets, and nothing
// else: see umami.js.
let umami: ((entry: { path: string, event?: boolean }) => void) | null = null

function toUmami(entry: { path: string, event?: boolean }) {
  umami ??= umamiSender(window, document)
  umami(entry)
}

// A pageview for the Umami trial's counter. GoatCounter counts the first view
// of a page load by itself and each later one when theme/index.ts tells it to;
// Umami's script is told to count nothing by itself, so that its views follow
// the same rules as everything else here.
export function countPageview(path: string) {
  if (suppressed()) return

  toUmami({ path })
}

export function countEvent(path: string, title = path) {
  if (suppressed()) return

  toUmami({ path, event: true })

  if ((window as any).goatcounter?.count) {
    send(path, title)
  } else {
    hold(path, title)
  }
}

// An event sent as the page may be going away, which the counter's own script
// cannot carry: it sends an image request, and a browser tearing a page down
// abandons those. sendBeacon is the one request a browser promises to finish,
// and the counter accepts a POST to its endpoint for exactly this.
function beacon(path: string, title: string) {
  if (suppressed()) return

  // Umami's script sends with a keepalive fetch, which a browser also
  // finishes after the page has gone.
  toUmami({ path, event: true })

  if (!navigator.sendBeacon) return

  const endpoint = document.querySelector<HTMLElement>('script[data-goatcounter]')?.dataset.goatcounter

  if (!endpoint) return

  try {
    const url = new URL(endpoint, location.href)

    url.searchParams.set('p', path)
    url.searchParams.set('e', 'true')
    url.searchParams.set('t', title)

    navigator.sendBeacon(url.toString())
  } catch {
    // A page on its way out is not a place to report anything.
  }
}

// Visible time on each page a reader views, as `site-time`, `rosetta-time` or
// `example-page-time` and a band - see time-on-page.js. Answers the function to
// call when the reader moves to another page.
export function countTimeOnPages(path: string): (path: string) => void {
  if (typeof document === 'undefined' || suppressed()) return () => {}

  const timer = pageTimer({
    now: () => performance.now(),
    visible: () => document.visibilityState === 'visible',
    send: (event: string) => beacon(event, event.slice(0, event.indexOf('/'))),
  })

  timer.start(path)

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') timer.shown()
    else timer.hidden()
  })

  // Both, because neither fires everywhere: a tab being closed may only report
  // pagehide, and a phone switching away may only report the other.
  window.addEventListener('pagehide', () => timer.hidden())

  return next => timer.start(next)
}

// Where a link goes, for the handful of destinations worth knowing about. The
// host rather than the URL, so one event stands for every link to that place and
// no path a reader visited is recorded.
const DESTINATIONS: [RegExp, string][] = [
  [/(^|\.)codespaces\.new$/, 'codespace'],
  [/(^|\.)marketplace\.visualstudio\.com$/, 'vscode-marketplace'],
  [/(^|\.)nuget\.org$/, 'nuget'],
  [/(^|\.)rosettacode\.org$/, 'rosetta-wiki'],
  [/(^|\.)github\.com$/, 'github']
]

export function destination(href: string): string | null {
  let host: string

  try {
    host = new URL(href, location.href).host
  } catch {
    return null
  }

  // A Codespace is opened by a github.com URL as often as by codespaces.new, so
  // it is recognised by its path before the host decides.
  if (/(^|\.)github\.com$/.test(host) && /\/codespaces\/new/.test(href)) return 'codespace'

  for (const [pattern, name] of DESTINATIONS) if (pattern.test(host)) return name

  return null
}

// One delegated listener for every outward link on the site, rather than a
// handler per page: the links live in Markdown and have nowhere to hang one.
// Only the destinations above are counted, so an ordinary link to anywhere else
// records nothing.
export function countOutboundLinks() {
  if (typeof document === 'undefined') return

  document.addEventListener('click', event => {
    const anchor = (event.target as Element | null)?.closest?.('a[href]')

    if (!anchor) return

    const name = destination(anchor.getAttribute('href') ?? '')

    if (name) countEvent(`outbound/${name}`, 'outbound link')
  })
}

// How far down a page a reader got - see reach.js. One observer for the whole
// site, and the elements it watches, each with the path it counts.
const tracker = reachTracker(path => countEvent(path, path.slice(0, path.indexOf('/'))))

const watched = new Map<Element, string>()

let observer: IntersectionObserver | null = null

function reachObserver(): IntersectionObserver | null {
  if (observer || typeof IntersectionObserver === 'undefined') return observer

  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const path = watched.get(entry.target)

      if (entry.isIntersecting && path) tracker.seen(path)
    }
  })

  return observer
}

// Count `path` the first time `element` comes into sight in this page view. For
// a part a component renders, which may arrive after the page itself.
export function watchReach(element: Element | null, path: string) {
  if (!element || suppressed() || watched.get(element) === path) return

  watched.set(element, path)
  reachObserver()?.observe(element)
}

// The parts of the home page: each section by its heading, the examples, and
// the last thing on the page.
function homeParts() {
  const doc = document.querySelector('.vp-doc')

  if (!doc) return

  for (const heading of doc.querySelectorAll('h2[id]')) watchReach(heading, `home-reach/${heading.id}`)

  watchReach(doc.querySelector('.ghul-switcher'), 'home-reach/examples')

  const blocks = doc.querySelectorAll(':scope > div > *')

  watchReach(blocks[blocks.length - 1] ?? null, 'home-reach/end')
}

// A page view has begun at `path`. Every watched part is counted again, which
// an observer only does for an element it is newly given; the home page's own
// parts are found afresh, since its content is replaced on each visit.
export function beginReach(path: string) {
  if (typeof document === 'undefined' || suppressed()) return

  tracker.view()
  observer?.disconnect()

  for (const element of [...watched.keys()]) {
    if (element.isConnected) observer?.observe(element)
    else watched.delete(element)
  }

  if (path === '/') homeParts()
}

// A link from the home page to another page on the site, counted under the part
// it was in: the next page view says where it went, and this says which part of
// the home page sent the reader there.
export function countHomeLinks() {
  if (typeof document === 'undefined') return

  document.addEventListener('click', event => {
    if (location.pathname !== '/') return

    const anchor = (event.target as Element | null)?.closest?.('.vp-doc a[href]')
    const href = anchor?.getAttribute('href') ?? ''

    if (!anchor || href.startsWith('#') || !isInSite(href, location.origin)) return

    const headings = [...document.querySelectorAll('.vp-doc h2[id]')]
    const part = partOf(headings, heading =>
      (heading.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0)

    countEvent(`home-link/${part}`, 'home page link')
  })
}
