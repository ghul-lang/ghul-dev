<script setup>
// The pictures on the home page: three short, silent videos that link to a page each, and below them one program with the
// picture that it draws in each place where it runs. The program is the slot, so that the Markdown file names it.
//
// The videos are 9, 7 and 5 seconds long. Those lengths are coprime, so the videos don't all start again at the
// same time. Each one only plays while it is on the screen, and waits for its button if the reader prefers reduced motion.
import { onBeforeUnmount, onMounted, reactive } from 'vue'

const TILES = [
  {
    title: 'ghūl OS',
    text: 'An operating system written in ghūl, with a shell, windows and the ghūl compiler.',
    link: '/ghul-os',
    video: '/home-ghul-os',
    description: "The ghūl OS screen: a shell's prompt, a round clock, a window with swinging pendulums, and a game of falling blocks"
  },
  {
    title: 'VS Code',
    text: "See the compiler's errors as you type. Here, a case is missing a variant.",
    link: '/tooling#the-visual-studio-code-extension',
    video: '/home-vscode',
    description: "ghūl source in VS Code, with the compiler's message: case is not exhaustive: missing RECTANGLE"
  },
  {
    title: 'the playground',
    text: 'Write and run programs in your browser, including programs that draw.',
    link: '/rosetta/rotating-rubik-s-cube',
    video: '/home-playground',
    description: "ghūl source in the playground, and the cube that the program draws"
  }
]

const PLACES = [
  { name: 'Linux', command: 'ghul run --target native' },
  { name: 'WebAssembly', command: 'ghul run --target wasm' },
  { name: '.NET', command: 'dotnet run' },
  { name: 'ghūl OS', command: 'run("julia.ghul")' }
]

const states = reactive(TILES.map(() => ({ wanted: false, on_screen: false, playing: false })))
const videos = []
let observer = null

function update(i) {
  const video = videos[i]
  if (!video) return

  if (states[i].wanted && states[i].on_screen) {
    // A browser only lets a page start a video by itself if the video is muted.
    video.muted = true
    video.play().catch(() => {})
  } else {
    video.pause()
  }
}

function toggle(i) {
  states[i].wanted = !states[i].playing
  states[i].on_screen = true
  update(i)
}

onMounted(() => {
  const wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches

  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const i = videos.indexOf(entry.target)
      states[i].on_screen = entry.isIntersecting
      update(i)
    }
  }, { threshold: 0.25 })

  videos.forEach((video, i) => {
    states[i].wanted = wanted
    observer.observe(video)
  })
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="home-tiles">
    <div v-for="(tile, i) in TILES" :key="tile.title" class="tile linked">
      <a :href="tile.link">
        <video
          :ref="video => { videos[i] = video }"
          :src="`${tile.video}.mp4`"
          :poster="`${tile.video}.webp`"
          :aria-label="tile.description"
          width="1040"
          height="650"
          muted
          loop
          playsinline
          disablepictureinpicture
          preload="none"
          @play="states[i].playing = true"
          @pause="states[i].playing = false"
        />
        <span class="title">{{ tile.title }}</span>
        <span class="text">{{ tile.text }}</span>
      </a>
      <button
        type="button"
        :aria-label="`${states[i].playing ? 'Pause' : 'Play'} the video of ${tile.title}`"
        @click="toggle(i)"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path v-if="states[i].playing" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          <path v-else d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
    <section class="tile program">
      <div class="source"><slot /></div>
      <div class="places">
        <figure v-for="place in PLACES" :key="place.name">
          <figcaption>
            <span class="title">{{ place.name }}</span>
            <code>{{ place.command }}</code>
          </figcaption>
          <img
            src="/home-julia.webp"
            :alt="`The fractal that the program draws on ${place.name}`"
            width="480"
            height="300"
            loading="lazy"
          />
        </figure>
      </div>
      <p class="text">
        <strong>One program, four places to run it.</strong> You can build it as a native executable, as WebAssembly or
        for .NET, and ghūl OS can compile and run it too. Each picture is the same, pixel for pixel.
      </p>
    </section>
  </div>
</template>

<style scoped>
.home-tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin: 40px 0;
}

.tile {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.linked {
  container-type: inline-size;
}

.linked a {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: inherit;
  font-weight: inherit;
  text-decoration: none;
}

.linked:hover {
  border-color: var(--vp-c-brand-1);
}

/* In the corner of the video, whose height is 62.5% of its width. */
.linked button {
  position: absolute;
  top: calc(62.5cqw - 36px);
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: rgb(0 0 0 / 60%);
  color: #fff;
  opacity: 0.55;
}

.linked:hover button,
.linked button:focus-visible {
  opacity: 1;
}

.linked svg {
  width: 18px;
  height: 18px;
}

video,
img {
  display: block;
  width: 100%;
  height: auto;
}

.title {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

a .title {
  padding: 12px 16px 0;
  color: var(--vp-c-brand-1);
}

.text {
  margin: 0;
  padding: 4px 16px 14px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.program {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

/* The editor has line numbers, so the same lines need more width in it. */
.program:has(.is-editing) {
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
}

.source :deep(.ghul-example) {
  height: 100%;
  margin: 0;
  border: 0;
  border-right: 1px solid var(--vp-c-divider);
  border-radius: 0;
}

.source :deep(.ghul-example-code) {
  font-size: 13px;
}

figcaption code {
  font-family: 'Fira Code', var(--vp-font-family-mono);
}

.places {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-content: start;
  padding: 16px;
}

figure {
  margin: 0;
}

figure img {
  border-radius: 6px;
}

figcaption {
  display: flex;
  flex-direction: column;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 1.5;
}

figcaption code {
  padding: 0;
  background: none;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.program .text {
  grid-column: 1 / -1;
  padding: 12px 16px;
  border-top: 1px solid var(--vp-c-divider);
}

@media (max-width: 800px) {
  .home-tiles,
  .program,
  .program:has(.is-editing) {
    grid-template-columns: minmax(0, 1fr);
  }

  .source :deep(.ghul-example) {
    border-right: 0;
  }
}
</style>
