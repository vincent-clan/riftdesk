import { defineConfig } from 'vitepress'

const github = 'https://github.com/vincent-clan/riftdesk'

export default defineConfig({
  title: 'RiftDesk',
  description: 'Browser VNC with direct clipboard passthrough, a built-in WebSocket bridge and quality presets.',
  base: process.env.DOCS_BASE || '/',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#c81f2b' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Epilogue:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    socialLinks: [
      { icon: 'github', link: github, ariaLabel: 'RiftDesk on GitHub' },
    ],
    search: {
      provider: 'local',
    },
  },
  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      link: '/',
      title: 'RiftDesk',
      description: 'Browser VNC with direct clipboard passthrough, a built-in WebSocket bridge and quality presets.',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/guide/getting-started' },
          { text: 'Clipboard', link: '/guide/clipboard' },
          { text: 'Console', link: '/guide/console' },
          { text: 'Reference', link: '/reference/configuration' },
          { text: 'FAQ', link: '/faq' },
        ],
        sidebar: [
          {
            text: 'Guide',
            items: [
              { text: 'Getting started', link: '/guide/getting-started' },
              { text: 'Clipboard', link: '/guide/clipboard' },
              { text: 'Console and quality', link: '/guide/console' },
              { text: 'Deployment and HTTPS', link: '/guide/deployment' },
            ],
          },
          {
            text: 'Reference',
            items: [
              { text: 'Configuration', link: '/reference/configuration' },
              { text: 'FAQ', link: '/faq' },
            ],
          },
        ],
        outline: { label: 'On this page' },
        docFooter: { prev: 'Previous page', next: 'Next page' },
        editLink: {
          pattern: `${github}/edit/main/docs/:path`,
          text: 'Edit this page on GitHub',
        },
        footer: {
          message: 'RiftDesk is released under the MIT License. The RFB core under app/vnc is MPL 2.0.',
          copyright: '© 2026 RiftDesk | Developed by Vincent-the-gamer',
        },
        returnToTopLabel: 'Return to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light mode',
        darkModeSwitchTitle: 'Switch to dark mode',
        langMenuLabel: 'Language',
      },
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      title: 'RiftDesk 文档',
      description: '浏览器 VNC 客户端，支持剪贴板直传、内置 WebSocket 桥接与画质档位。',
      themeConfig: {
        nav: [
          { text: '指南', link: '/zh/guide/getting-started' },
          { text: '剪贴板', link: '/zh/guide/clipboard' },
          { text: '控制台', link: '/zh/guide/console' },
          { text: '参考', link: '/zh/reference/configuration' },
          { text: '常见问题', link: '/zh/faq' },
        ],
        sidebar: [
          {
            text: '指南',
            items: [
              { text: '快速开始', link: '/zh/guide/getting-started' },
              { text: '剪贴板', link: '/zh/guide/clipboard' },
              { text: '控制台与画质', link: '/zh/guide/console' },
              { text: '部署与 HTTPS', link: '/zh/guide/deployment' },
            ],
          },
          {
            text: '参考',
            items: [
              { text: '配置项', link: '/zh/reference/configuration' },
              { text: '常见问题', link: '/zh/faq' },
            ],
          },
        ],
        outline: { label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
        editLink: {
          pattern: `${github}/edit/main/docs/:path`,
          text: '在 GitHub 上编辑此页',
        },
        footer: {
          message: 'RiftDesk 采用 MIT 许可；app/vnc 下的 RFB 核心采用 MPL 2.0 许可。',
          copyright: '© 2026 RiftDesk ｜ 由Vincent-the-gamer开发',
        },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        langMenuLabel: '语言',
      },
    },
  },
})
