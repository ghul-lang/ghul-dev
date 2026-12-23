// Referrers that mean a visit isn't a reader's.
//
// Some crawlers run a page's scripts in an ordinary-looking browser from many
// networks, and claim on every page to have come from the same unrelated site.
// Nothing else tells them from readers, so a visit from a host listed here is
// not counted at all, by either counter.
//
// To add a host: add its name to JUNK_REFERRERS, without `www.`, a scheme or a
// path, since its subdomains match too. Then make the same change in
// ghul-playground, whose pages are counted as part of this site: the list in
// web/wwwroot/events.js, and the inline scripts in index.html and repl.html.
// List only a host no reader would follow a link from.
//
// The referrer is read from the page and nothing is stored, so a full page load
// that names another referrer is a new visit and is counted. The crawler that
// aocr.org is here for names it on every load.
export const JUNK_REFERRERS = ['aocr.org']

// Whether a referrer, as `document.referrer` gives it, is one of `hosts` or a
// subdomain of one. An empty or malformed referrer isn't. countingGuard puts
// this function's own text in the page, so it can use nothing from outside it.
export function isJunkReferrer(referrer, hosts) {
  try {
    const host = new URL(referrer).hostname

    return hosts.some(junk => host === junk || host.endsWith('.' + junk))
  } catch {
    return false
  }
}

// The inline script that runs before GoatCounter's own, which counts a page's
// first view without asking events.ts. It tells the counter not to when the
// browser is automated or the referrer is junk, the two things `suppressed` in
// events.ts reads that the counter doesn't check for itself.
export function countingGuard() {
  return `if ((typeof navigator !== "undefined" && navigator.webdriver) || (${isJunkReferrer})(document.referrer, ${JSON.stringify(JUNK_REFERRERS)})) window.goatcounter = { no_onload: true }`
}
