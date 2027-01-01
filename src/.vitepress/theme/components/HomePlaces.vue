<script setup>
// One program, with the picture that it draws in each place where it runs. The program and the caption are slots, so that
// the Markdown file has them.
const PLACES = [
  { name: 'Linux', command: 'ghul run --target native' },
  { name: 'WebAssembly', command: 'ghul run --target wasm' },
  { name: '.NET', command: 'dotnet run' },
  { name: 'ghūl OS', command: 'run("julia.ghul")' }
]
</script>

<template>
  <section class="program">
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
    <div class="caption"><slot name="caption" /></div>
  </section>
</template>

<style scoped>
.program {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  overflow: hidden;
  margin: 40px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

/* The editor has line numbers, so the same lines need more width in it. */
.program:has(.is-editing) {
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
}

img {
  display: block;
  width: 100%;
  height: auto;
}

.title {
  font-weight: 600;
  color: var(--vp-c-text-1);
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

.caption {
  grid-column: 1 / -1;
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  border-top: 1px solid var(--vp-c-divider);
}

.caption :deep(p) {
  margin: 0;
  line-height: inherit;
}

@media (max-width: 800px) {
  .program,
  .program:has(.is-editing) {
    grid-template-columns: minmax(0, 1fr);
  }

  .source :deep(.ghul-example) {
    border-right: 0;
  }
}
</style>
