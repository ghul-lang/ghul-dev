<script setup>
// The videos on the home page, one at a time: short and silent, each with a link to a page about what it shows. When one
// ends, the next one starts.
//
// A video only plays while it is on the screen. It waits while the reader points at it, or has moved the keyboard's focus
// here, unless they then start it or choose an entry. If the reader prefers reduced motion, a video only plays when they
// start it.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const ENTRIES = [
  {
    title: 'ghūl OS',
    text: 'An operating system written in ghūl. Here, it compiles and runs a program, then runs it again after a change in its editor.',
    link: '/ghul-os',
    video: '/home-ghul-os',
    description: "The ghūl OS screen, with a system monitor, a game of falling blocks, a clock and a document open: a program draws a fractal at the shell's prompt, an editor window opens to change its colors, and the program draws the fractal again in green"
  },
  {
    title: 'VS Code',
    text: "The compiler's errors, completion and hover as you type.",
    link: '/tooling#the-visual-studio-code-extension',
    video: '/home-vscode',
    description: "ghūl source in VS Code: the compiler's message that a case is not exhaustive, completion for the missing case, and a function's type on hover"
  },
  {
    title: 'playground',
    text: 'Write and run programs in your browser, including programs that draw.',
    link: '/rosetta/rotating-rubik-s-cube',
    video: '/home-playground',
    description: 'ghūl source in the playground, and the cube that the program draws'
  }
]

const index = ref(0)
const current = computed(() => ENTRIES[index.value])

// The video on top. After a change of entry, it's the previous one until the browser has drawn the new one's first frame.
const shown = ref(0)

const playing = ref(false)

// Whether videos should play, when nothing below holds them.
let wanted = false
let reduced = false

let on_screen = false
let pointed_at = false
let focused = false

// Whether the reader started the current video while they point at it or have the focus here.
let started = false

const root = ref(null)
const videos = []
const rewinding = new Set()
const tabs = []
let observer = null

// The green line on the current entry, which fills as the video plays.
const line = ref([])
let frame = 0

const is_held = () => (pointed_at || focused) && !started

function update() {
  videos.forEach((video, i) => {
    if (i !== index.value) video?.pause()
  })

  const video = videos[index.value]
  if (!video) return

  if (wanted && on_screen && !is_held()) {
    // A browser only lets a page start a video by itself if the video is muted.
    video.muted = true
    video.play().catch(() => {})
  } else {
    video.pause()
  }
}

function fill(played) {
  if (!reduced) line.value[0]?.style.setProperty('--played', played)
}

function follow() {
  cancelAnimationFrame(frame)

  const video = videos[index.value]
  if (!video) return

  fill(video.currentTime / video.duration || 0)
  if (!video.paused) frame = requestAnimationFrame(follow)
}

// Takes a video back to its start. It isn't shown until the browser has drawn that frame, because it would show the old one.
function rewind(i) {
  const video = videos[i]
  if (!video || video.currentTime === 0) return

  const done = () => {
    rewinding.delete(i)
    if (i === index.value) reveal()
  }

  const drawn = (_, { mediaTime }) => {
    if (mediaTime < 1) done()
    else video.requestVideoFrameCallback(drawn)
  }

  rewinding.add(i)
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(drawn)
  else video.addEventListener('seeked', done, { once: true })

  video.currentTime = 0
}

async function reveal() {
  const previous = shown.value
  shown.value = index.value
  await nextTick()

  if (previous !== shown.value) rewind(previous)
}

async function show(i) {
  index.value = (i + ENTRIES.length) % ENTRIES.length
  playing.value = false
  await nextTick()

  if (index.value === shown.value) rewind(index.value)
  else if (!rewinding.has(index.value)) reveal()

  if (wanted) fill(0)
  update()
}

function choose(i) {
  if (!reduced) wanted = true
  started = !reduced
  show(i)
}

function toggle() {
  wanted = !playing.value
  started = wanted
  on_screen = true
  update()
}

function ended() {
  started = false

  if (reduced) wanted = false
  else if (!is_held()) show(index.value + 1)
}

function move(event) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
  if (!step) return

  event.preventDefault()
  choose(index.value + step)
  tabs[index.value].focus()
}

// A finger doesn't point at anything between touches.
function point(event, is_over) {
  if (event.pointerType !== 'mouse') return

  pointed_at = is_over
  started = false
  update()
}

// A click moves the focus too, but the reader isn't using the keyboard then.
function focus(event) {
  if (focused || !event.target.matches(':focus-visible')) return

  focused = true
  update()
}

function blur(event) {
  if (!focused || root.value.contains(event.relatedTarget)) return

  focused = false
  started = false
  update()
}

onMounted(() => {
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  wanted = !reduced

  observer = new IntersectionObserver(entries => {
    on_screen = entries[entries.length - 1].isIntersecting
    update()
  }, { threshold: 0.25 })

  observer.observe(root.value.querySelector('.stage'))
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <section ref="root" class="showcase" aria-label="videos" @focusin="focus" @focusout="blur">
    <div
      id="showcase-stage"
      class="stage"
      role="tabpanel"
      :aria-labelledby="`showcase-tab-${index}`"
      @pointerenter="point($event, true)"
      @pointerleave="point($event, false)"
    >
      <video
        v-for="(entry, i) in ENTRIES"
        :key="entry.video"
        :ref="video => { videos[i] = video }"
        :class="{ 'is-current': i === shown }"
        :aria-hidden="i !== index"
        :src="`${entry.video}.mp4`"
        :poster="`${entry.video}.webp`"
        :aria-label="entry.description"
        muted
        playsinline
        disablepictureinpicture
        preload="none"
        @play="i === index && (playing = true, follow())"
        @pause="i === index && (playing = false)"
        @ended="i === index && ended()"
      />
      <button
        type="button"
        :aria-label="`${playing ? 'Pause' : 'Play'} the video of ${current.title}`"
        @click="toggle"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path v-if="playing" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          <path v-else d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
    <div class="side">
      <div class="entries" role="tablist" aria-label="videos" @keydown="move">
        <button
          v-for="(entry, i) in ENTRIES"
          :id="`showcase-tab-${i}`"
          :key="entry.title"
          :ref="tab => { tabs[i] = tab }"
          type="button"
          role="tab"
          aria-controls="showcase-stage"
          :aria-selected="i === index"
          :tabindex="i === index ? 0 : -1"
          @click="choose(i)"
        >
          <span class="title">{{ entry.title }}</span>
          <span class="text">{{ entry.text }}</span>
          <span v-if="i === index" ref="line" class="line" aria-hidden="true" />
        </button>
      </div>
      <!-- All of them are in the same place, so the page keeps its height when the entry changes. -->
      <div class="details">
        <p v-for="(entry, i) in ENTRIES" :key="entry.title" :class="{ 'is-current': i === index }">
          <span class="text">{{ entry.text }}</span>
          {{ ' ' }}
          <a :href="entry.link">more about {{ entry.title }}</a>
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.showcase {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 24px;
  margin: 0 0 40px;
}

.stage {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  box-sizing: content-box;
  /* Half of 1440 x 900, so that a video of that size is sharp on every screen. The border is outside. */
  width: 720px;
  height: 450px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: #000;
}

video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #000;
}

/* The others are behind it, not hidden, because a browser doesn't draw a hidden video's new frame until it's shown. */
video.is-current {
  z-index: 1;
}

.stage button {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgb(0 0 0 / 60%);
  color: #fff;
  opacity: 0.6;
}

.stage:hover button,
.stage button:focus-visible {
  opacity: 1;
}

.stage svg {
  width: 22px;
  height: 22px;
}

.side {
  display: flex;
  flex-direction: column;
}

.entries {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.entries button {
  padding: 12px 16px;
  position: relative;
  border-left: 3px solid var(--vp-c-divider);
  border-radius: 0 8px 8px 0;
  text-align: left;
}

.entries button:hover {
  border-color: var(--vp-c-brand-1);
}

.entries [aria-selected='true'],
.entries [aria-selected='true']:hover {
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 30%, transparent);
  background: var(--vp-c-bg-soft);
}

/* Over the entry's border. It's full until a video starts. */
.line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -3px;
  width: 3px;
  background: var(--vp-c-brand-1);
  transform: scaleY(var(--played, 1));
  transform-origin: top;
}

.title,
.entries .text {
  display: block;
}

.title {
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  color: var(--vp-c-text-1);
}

.entries [aria-selected='true'] .title {
  color: var(--vp-c-brand-1);
}

.text {
  font-size: 15px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.details {
  display: grid;
  margin-top: 16px;
  padding-left: 19px;
}

.details p {
  grid-area: 1 / 1;
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
  visibility: hidden;
}

.details .is-current {
  visibility: visible;
}

.details a {
  white-space: nowrap;
}

.details .text {
  display: none;
}

/* Beside a smaller video, the list only has room for the titles. */
@media (max-width: 1199px) {
  .entries .text {
    display: none;
  }

  .details .text {
    display: inline;
  }
}

@media (max-width: 1099px) {
  .showcase {
    grid-template-columns: minmax(0, 740fr) minmax(0, 388fr);
  }

  .stage {
    box-sizing: border-box;
    width: auto;
    height: auto;
    aspect-ratio: 8 / 5;
  }
}

@media (max-width: 899px) {
  .showcase {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .entries {
    flex-direction: row;
    justify-content: space-between;
    gap: 4px;
  }

  .entries button {
    flex: 1 1 auto;
    padding: 8px 4px;
    border-left: 0;
    border-bottom: 3px solid var(--vp-c-divider);
    border-radius: 0;
    text-align: center;
  }

  .entries [aria-selected='true'],
  .entries [aria-selected='true']:hover {
    background: none;
  }

  .line {
    top: auto;
    right: 0;
    bottom: -3px;
    left: 0;
    width: auto;
    height: 3px;
    transform: scaleX(var(--played, 1));
    transform-origin: left;
  }

  .title {
    font-size: 15px;
    line-height: 24px;
    white-space: nowrap;
  }

  .details {
    margin-top: 12px;
    padding-left: 0;
  }
}
</style>
