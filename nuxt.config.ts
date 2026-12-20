// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-20',
  devtools: { enabled: false },
  runtimeConfig: {
    public: {
      vncHost: process.env.VNC_HOST || '127.0.0.1',
      vncPort: Number(process.env.VNC_PORT || 5900),
    },
  },
  nitro: {
    experimental: { websocket: true },
  },
  app: {
    rootTag: 'main',
    head: {
      htmlAttrs: { lang: 'zh-CN' },
    },
  },
  typescript: {
    strict: false,
  },
});
