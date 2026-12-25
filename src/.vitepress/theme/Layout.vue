<script setup>
import DefaultTheme from 'vitepress/theme'
import RosettaAside from './components/RosettaAside.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #aside-outline-before>
      <RosettaAside />
    </template>
    <template #doc-after>
      <p class="page-license">
        Text and images: <a href="/license">CC BY-SA 4.0</a>. Example programs: <a href="/license">MIT</a>.
      </p>
    </template>
  </Layout>
</template>
