---
layout: home
hero:
  name: RiftDesk
  text: 浏览器 VNC，剪贴板直传
  tagline: 用一个 Nuxt 进程连接 Windows、Linux 或 macOS 远程桌面。本机复制后按 Ctrl+V / Cmd+V 直接粘贴，远端复制也会写回本机剪贴板。
  image:
    src: /logo.svg
    alt: RiftDesk
  actions:
    - theme: brand
      text: 快速开始
      link: /zh/guide/getting-started
    - theme: alt
      text: 剪贴板指南
      link: /zh/guide/clipboard
    - theme: alt
      text: GitHub
      link: https://github.com/vincent-clan/riftdesk
features:
  - title: 单进程，内置桥接
    details: Nuxt 服务同时提供页面与 /ws 升级，把二进制 RFB 帧直接转发到 VNC 服务器的 TCP 端口，无需额外部署或维护中继服务。
  - title: 剪贴板无需菜单中转
    details: 本机按 Ctrl+V 或 Cmd+V 时，剪贴板内容会直接发往远端桌面。UTF-8 / GBK 只需选择编码，不需要剪贴板输入框。
  - title: 图片剪贴板（DIB）
    details: 通过 RFB Extended Clipboard 的 DIB 格式双向传输图片：本机图片可发给远端，远端复制的图片会写入本机剪贴板。
  - title: 画质档位
    details: 连接中可切换「流畅 / 均衡 / 高清」，每档即时调整 RFB qualityLevel 与 compressionLevel。
  - title: 按远端系统选粘贴快捷键
    details: 根据 VNC 握手线索区分 Windows、Linux、macOS 服务端，远端为 macOS 时发送 Cmd+V，其余发送 Ctrl+V。
  - title: 点状光标兜底
    details: 服务端不发送光标或光标透明时，RiftDesk 会显示点状指针。默认开启，并可在会话面板关闭。
---
