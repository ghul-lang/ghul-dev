<script setup>
// The layers of ghūl OS. It is inline rather than an image file so that its
// colors follow the site's light and dark themes. The plain-text copy of the page has the
// description in its place (render-text.ts).
defineProps({
  description: { type: String, required: true }
})
</script>

<template>
  <svg
    class="ghul-os-diagram"
    viewBox="0 0 720 332"
    role="img"
    :aria-label="description"
  >
    <defs>
      <marker id="ghul-os-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path class="arrow-head" d="M0 0 10 5 0 10z" />
      </marker>
    </defs>

    <g class="programs">
      <rect x="150" y="20" width="120" height="44" rx="6" />
      <rect x="290" y="20" width="120" height="44" rx="6" />
      <rect x="430" y="20" width="270" height="44" rx="6" />
    </g>
    <g class="services">
      <rect x="150" y="124" width="120" height="44" rx="6" />
      <rect x="290" y="124" width="120" height="44" rx="6" />
      <rect x="430" y="124" width="120" height="44" rx="6" />
      <rect x="580" y="124" width="120" height="44" rx="6" />
    </g>
    <rect class="kernel" x="150" y="196" width="550" height="44" rx="6" />
    <rect class="hardware" x="150" y="268" width="550" height="44" rx="6" />

    <text x="210" y="47">shell</text>
    <text x="350" y="47">compiler</text>
    <text x="565" y="47">your programs</text>
    <text x="210" y="151">display</text>
    <text x="350" y="151">console</text>
    <text x="490" y="151">file system</text>
    <text x="640" y="151">disk driver</text>
    <text x="425" y="223">scheduler, virtual memory, IPC, device access</text>
    <text x="425" y="295">CPU, RAM, screen, keyboard, mouse, disk</text>

    <text class="layer" x="20" y="39">programs</text>
    <text class="note" x="20" y="57">user mode</text>
    <text class="layer" x="20" y="143">services</text>
    <text class="note" x="20" y="161">user mode</text>
    <text class="layer" x="20" y="215">kernel</text>
    <text class="note" x="20" y="233">kernel mode</text>
    <text class="layer" x="20" y="295">hardware</text>
    <text class="note" x="362" y="99">IPC calls</text>

    <path class="line" d="M150 70V76H700V70M150 118V112H550V118" />
    <g class="line" marker-end="url(#ghul-os-arrow)">
      <path d="M350 76V110" />
      <path d="M550 146H578" />
      <path d="M290 146H272" />
    </g>
  </svg>
</template>

<style scoped>
.ghul-os-diagram {
  display: block;
  width: 100%;
  max-width: 720px;
  height: auto;
  margin: 16px 0;
  font-size: 15px;
}

text {
  fill: var(--vp-c-text-1);
  text-anchor: middle;
}

.layer {
  font-weight: 600;
  text-anchor: start;
}

.note {
  fill: var(--vp-c-text-2);
  font-size: 13px;
  text-anchor: start;
}

.programs { fill: var(--vp-c-indigo-soft); stroke: var(--vp-c-indigo-3); }
.services { fill: var(--vp-c-green-soft); stroke: var(--vp-c-green-3); }
.kernel { fill: var(--vp-c-yellow-soft); stroke: var(--vp-c-yellow-3); }
.hardware { fill: var(--vp-c-default-soft); stroke: var(--vp-c-text-3); }

.line {
  fill: none;
  stroke: var(--vp-c-text-2);
  stroke-width: 1.5;
}

.arrow-head {
  fill: var(--vp-c-text-2);
}
</style>
