<script setup>
// One program, run in four places. Each picture is a capture of the place, with the command and what the program drew. The
// program and the caption are slots, so that the Markdown file has them.
const PLACES = [
  {
    name: 'Linux',
    how: 'ghul run --target native',
    file: 'native',
    alt: 'A terminal with the command ghul run --target native, and the fractal that the program drew'
  },
  {
    name: 'WebAssembly',
    how: 'in the playground',
    text: true,
    file: 'wasm',
    alt: 'The ghūl playground in a browser, with the program and the fractal that it drew'
  },
  {
    name: '.NET',
    how: 'dotnet run',
    file: 'dotnet',
    alt: 'A terminal with the command dotnet run, and the fractal that the program drew'
  },
  {
    name: 'ghūl OS',
    how: 'run("julia.ghul")',
    file: 'ghul-os',
    alt: "ghūl OS's console with the command run(\"julia.ghul\"), and the fractal that the program drew"
  }
]
</script>

<template>
  <section class="program">
    <div class="source"><slot /></div>
    <div class="places">
      <figure v-for="place in PLACES" :key="place.name">
        <figcaption>
          <span class="title">{{ place.name }}</span>
          <span v-if="place.text" class="how">{{ place.how }}</span>
          <code v-else class="how">{{ place.how }}</code>
        </figcaption>
        <img :src="`/home-julia-${place.file}.webp`" :alt="place.alt" width="796" height="712" loading="lazy" />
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

.source {
  background: var(--vp-code-block-bg);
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

.places {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-content: start;
  padding: 16px;
}

/* If a command takes two lines, the pictures beside each other still line up. */
figure {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin: 0;
}

figure img {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}

figcaption {
  display: flex;
  flex-direction: column;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 1.5;
}

.title {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.how {
  padding: 0;
  background: none;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

code.how {
  font-family: 'Fira Code', var(--vp-font-family-mono);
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
