<script setup>
// The video of ghūl OS: a silent preview that loops, and the full video when the reader asks for it. The preview only
// plays while it is on the screen, and it waits for the button if the reader prefers reduced motion.
//
// The videos in /video/ aren't in the repository or the build. They are copied to the server by hand, and the deploy leaves
// that directory alone. A build without them shows the picture that the preview starts with.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  description: { type: String, required: true }
})

// Bound in the template rather than written there, because the build would look for a file that's written there.
const VIDEO = '/video/ghul-os-1'

const preview = ref(null)
const full = ref(null)
const show_full = ref(false)
const playing = ref(false)
const missing = ref(false)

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
      v-if="show_full && !missing"
      ref="full"
      controls
      playsinline
      preload="metadata"
      width="1920"
      height="1080"
      poster="/ghul-os-video-poster.webp"
      :aria-label="description"
    >
      <source :src="`${VIDEO}-av1.mp4`" type="video/mp4; codecs=av01.0.09M.08" />
      <source :src="`${VIDEO}.mp4`" type="video/mp4" @error="missing = true" />
      <track kind="captions" src="/ghul-os-video.vtt" srclang="en" label="English" default />
    </video>
    <template v-else>
      <video
        ref="preview"
        :src="`${VIDEO}-preview.mp4`"
        muted
        loop
        playsinline
        preload="none"
        width="1280"
        height="720"
        poster="/ghul-os-preview-poster.webp"
        :aria-label="description"
        @play="playing = true"
        @pause="playing = false"
        @error="missing = true"
      />
      <div v-if="!missing" class="buttons">
        <button type="button" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</button>
        <button type="button" class="full" @click="watch_full">Watch the full video (1:35)</button>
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
