// The Umami trial's counter, beside GoatCounter. Its events carry properties,
// so a path is split back into the family, which names the event, and its
// segments, each under the name below. The last name takes whatever segments
// remain. ghul-playground's events.js has the same table, since the
// playground and this site report to one Umami site.
//
// Nothing goes to it that GoatCounter is not also sent, and events.ts decides
// that: these functions only translate and deliver.
const FIELDS = {
  'mini-ide-open': ['host', 'source'],
  'mini-ide-theme': ['host', 'theme'],
  'mini-ide-run': ['host', 'mode', 'program'],
  'mini-ide-result': ['host', 'outcome'],
  'mini-ide-first-output': ['host', 'band'],
  'mini-ide-action': ['host', 'action'],
  'mini-ide-nav': ['host', 'link'],
  'mini-ide-target': ['host', 'target'],
  'mini-ide-analyser': ['host', 'state'],
  'mini-ide-error': ['host', 'class', 'detail'],
  'mini-ide-time': ['host', 'band'],
  'repl-open': [],
  'repl-cell': ['outcome'],
  'repl-cells-in-session': ['band'],
  'repl-action': ['action'],
  'repl-analyser': ['state'],
  'repl-error': ['class', 'detail'],
  'repl-time': ['band'],
  'code-copy': ['example'],
  'rosetta-open': ['task'],
  'rosetta-more': ['kind', 'position'],
  'rosetta-link': ['target'],
  'rosetta-reach': ['part'],
  'home-reach': ['part'],
  'home-link': ['part'],
  'outbound': ['destination'],
  'site-time': ['band'],
  'rosetta-time': ['band'],
  'example-page-time': ['band'],
}

// The event name and properties a path becomes. A family not listed above
// keeps its segments as one `detail`, so it still arrives whole.
export function umamiEvent(path) {
  const [name, ...rest] = path.split('/')
  const fields = FIELDS[name] ?? ['detail']
  const data = {}

  fields.forEach((field, i) => {
    const value = i === fields.length - 1 ? rest.slice(i).join('/') : rest[i]

    if (value) data[field] = value
  })

  return { name, data }
}

// Delivery, given the page's `window` and `document`. What is sent before the
// tracker's script has loaded waits for it, up to a limit, and is dropped if
// the script fails, so a counter that never arrives leaves nothing waiting.
export function umamiSender(win, doc, limit = 20) {
  let waiting = null
  let settled = false

  const deliver = entry => {
    try {
      if (entry.event) {
        const { name, data } = umamiEvent(entry.path)

        win.umami.track(name, data)
      } else {
        win.umami.track(props => ({ ...props, url: entry.path }))
      }
    } catch {
      // A counter that fails is not a reason for the page to.
    }
  }

  return entry => {
    if (win.umami?.track) {
      deliver(entry)
      return
    }

    if (settled) return

    if (waiting) {
      if (waiting.length < limit) waiting.push(entry)
      return
    }

    // Not id="umami": an element with that id is window.umami, and the
    // tracker would take it for an instance of itself already loaded.
    const script = doc.getElementById('umami-script')

    if (!script) return

    waiting = [entry]

    const settle = loaded => {
      const held = waiting ?? []

      waiting = null
      settled = true

      if (loaded && win.umami?.track) for (const one of held) deliver(one)
    }

    script.addEventListener('load', () => settle(true), { once: true })
    script.addEventListener('error', () => settle(false), { once: true })
  }
}
