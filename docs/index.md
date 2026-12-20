---
layout: home
hero:
  name: RiftDesk
  text: Browser VNC with direct clipboard
  tagline: Open a remote Windows, Linux or macOS desktop from one Nuxt process. Copy on your computer, paste with Ctrl+V or Cmd+V, and let remote copies land back in your clipboard.
  image:
    src: /logo.svg
    alt: RiftDesk
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: Clipboard guide
      link: /guide/clipboard
    - theme: alt
      text: GitHub
      link: https://github.com/vincent-clan/riftdesk
features:
  - title: One process, built-in bridge
    details: The Nuxt server serves the UI and upgrades /ws to forward binary RFB frames directly to the VNC server over TCP. No separate relay service to install or supervise.
  - title: Clipboard without a middle menu
    details: Text pasted with Ctrl+V or Cmd+V goes straight to the remote desktop. UTF-8 and GBK encodings are selectable without a clipboard text box.
  - title: Images over DIB
    details: Extended Clipboard DIB transfers let you send a local image to the remote side and receive remote images into your local clipboard.
  - title: Quality presets
    details: Switch between Smooth, Balanced and High while connected. Each preset adjusts RFB quality and compression levels immediately.
  - title: Remote-OS paste shortcuts
    details: Handshake hints distinguish Windows, Linux and macOS servers, then choose Ctrl+V or Cmd+V for the remote desktop.
  - title: Dot cursor fallback
    details: When the VNC server sends no cursor or a transparent cursor, RiftDesk draws a dot cursor. It stays on by default and can be toggled during a session.
---
