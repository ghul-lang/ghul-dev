<script setup>
// The video of ghūl OS: a silent preview that loops, and the full video when the reader asks for it. The preview only
// plays while it is on the screen, and it waits for the button if the reader prefers reduced motion.
//
// The preview is the last part of the full video. The home page uses it too.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  description: { type: String, required: true }
})

const preview = ref(null)
const full = ref(null)
const show_full = ref(false)
const playing = ref(false)

let wanted = false
let on_screen = false
let observer = null

function update() {
  const video = preview.value
  if (!video) return

  if (wanted && on_screen) {
    // A browser only lets a page start a video by itself if the video is muted.
    video.muted = true
    video.play().catch(() => {})
  } else {
    video.pause()
  }
}

function toggle() {
  wanted = !playing.value
  on_screen = true
  update()
}

async function watch_full() {
  observer?.disconnect()
  show_full.value = true
  await nextTick()
  const video = full.value
  video.textTracks[0].mode = 'showing'
  video.focus()
  video.play().catch(() => {})
}

onMounted(() => {
  wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches

  observer = new IntersectionObserver(([entry]) => {
    on_screen = entry.isIntersecting
    update()
  }, { threshold: 0.25 })
  observer.observe(preview.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="ghul-os-video">
    <video
      v-if="show_full"
      ref="full"
      controls
      playsinline
      preload="metadata"
      width="1440"
      height="900"
      src="/ghul-os-tour.mp4"
      poster="/home-ghul-os.webp"
      :aria-label="description"
    >
      <track kind="captions" src="/ghul-os-tour.vtt" srclang="en" label="English" default />
    </video>
    <template v-else>
      <video
        ref="preview"
        src="/home-ghul-os.mp4"
        muted
        loop
        playsinline
        preload="none"
        width="1440"
        height="900"
        poster="/home-ghul-os.webp"
        :aria-label="description"
        @play="playing = true"
        @pause="playing = false"
      />
      <div class="buttons">
        <button type="button" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</button>
        <button type="button" class="full" @click="watch_full">Watch the full video (2:03)</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ghul-os-video {
  margin: 16px 0;
}

video {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 8px;
  background: #000;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

button {
  padding: 4px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
}

button:hover {
  border-color: var(--vp-c-brand-1);
}

.full {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
</style>
