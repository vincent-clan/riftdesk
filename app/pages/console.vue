<script setup lang="ts">
const { lang, t } = useRiftI18n()

useHead(() => ({
  htmlAttrs: {
    lang: lang.value === 'zh' ? 'zh-CN' : 'en',
  },
  title: t('c.pageTitle'),
  meta: [
    { name: 'description', content: t('c.metaDescription') },
    { name: 'page-type', content: 'software' },
    { name: 'site-kind', content: 'software' },
    { name: 'theme-color', content: '#0c0b0b' },
  ],
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Epilogue:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  ],
  bodyAttrs: { class: 'rd-console-page' },
}))
</script>

<template>
  <div class="console-shell">
    <RiftConsole />
  </div>
</template>

<style>
html:has(body.rd-console-page) { background: #0c0b0b; }
body.rd-console-page { margin: 0; background: #0c0b0b; color: #f4efe5; min-height: 100svh; }
body.rd-console-page .console-shell { min-height: 100svh; padding: 14px; display: flex; }
@media (min-width: 901px) {
  body.rd-console-page { overflow: hidden; }
  body.rd-console-page .console-shell { height: 100svh; min-height: 0; overflow: hidden; }
}
body.rd-console-page .console-shell > .rd-console { flex: 1; min-height: calc(100svh - 28px); }
@media (max-width: 639px) {
  body.rd-console-page .console-shell { padding: 0; }
  body.rd-console-page .console-shell > .rd-console { min-height: 100svh; border: 0; }
}
</style>
