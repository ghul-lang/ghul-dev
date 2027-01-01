<script setup>
// The pictures on the home page: three that link to a page each, and below them one program with the picture that it
// draws in each place where it runs. The program's source is the slot, so that the Markdown file holds it.
const TILES = [
  {
    title: 'ghūl OS',
    text: 'An operating system written in ghūl, with a shell, windows and the ghūl compiler.',
    link: '/ghul-os',
    image: '/home-ghul-os.webp',
    alt: "The ghūl OS screen: a shell's prompt, a round clock, a window with swinging pendulums, and a game of falling blocks"
  },
  {
    title: 'VS Code',
    text: "See the compiler's errors as you type. Here, a case is missing a variant.",
    link: '/tooling#the-visual-studio-code-extension',
    image: '/home-vscode.webp',
    alt: "ghūl source in VS Code, with the compiler's message: case is not exhaustive: missing RECTANGLE"
  },
  {
    title: 'the playground',
    text: 'Write and run programs in your browser, including programs that draw.',
    link: 'https://ghul.dev/playground/',
    target: '_self',
    image: '/home-playground.webp',
    alt: "ghūl source in the playground, and the cube that the program draws"
  }
]

const PLACES = [
  { name: 'Linux', command: 'ghul run --target native' },
  { name: 'WebAssembly', command: 'ghul run --target wasm' },
  { name: '.NET', command: 'dotnet run' },
  { name: 'ghūl OS', command: 'run("julia.ghul")' }
]
</script>

<template>
  <div class="home-tiles">
    <a v-for="tile in TILES" :key="tile.title" class="tile" :href="tile.link" :target="tile.target">
      <img :src="tile.image" :alt="tile.alt" width="1040" height="650" loading="lazy" />
      <span class="title">{{ tile.title }}</span>
      <span class="text">{{ tile.text }}</span>
    </a>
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
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: inherit;
  font-weight: inherit;
  text-decoration: none;
}

a.tile:hover {
  border-color: var(--vp-c-brand-1);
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

a.tile .title {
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

.source :deep(div[class*='language-']) {
  height: 100%;
  margin: 0;
  border-radius: 0;
}

.source :deep(code),
figcaption code {
  font-family: 'Fira Code', var(--vp-font-family-mono);
}

.source :deep(code) {
  font-size: 13px;
}

.source :deep(.lang) {
  display: none;
}

.places {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-content: center;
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
  .program {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
