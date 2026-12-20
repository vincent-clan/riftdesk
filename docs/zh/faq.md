# 常见问题

## 需要另外安装中继或 VNC 代理吗？

不需要。RiftDesk 的 Nuxt 服务自带 `/ws` 的 WebSocket 到 TCP 桥接。运行一个服务进程并打开 `/console` 即可。

## 支持哪些操作系统？

支持 Windows、Linux、macOS 上的标准 VNC 服务端。RiftDesk 是浏览器客户端与桥接器，远端桌面平台由 VNC 服务端决定。控制台会根据握手线索为 Windows/Linux 选择 `Ctrl+V`，为 macOS 选择 `Cmd+V`。

## 服务端不在 5900 端口时能用吗？

可以。在控制台 **Port** 字段填写实际端口，或传入 `?port=5901`。服务端默认值可用 `VNC_PORT` 配置，不需要改代码。

## 为什么没有剪贴板输入框？

剪贴板内容直接取自本机真实剪贴板；面板只用于选择标准 cut text 的编码。复制本机内容后，点击远端桌面按 `Ctrl+V` / `Cmd+V` 即可。

## 中文粘贴乱码怎么办？

在剪贴板编码中切换 **UTF-8** 与 **GBK**。旧版 Windows VNC 服务端通常需要 GBK，现代服务端通常使用 UTF-8。扩展剪贴板消息始终使用 UTF-8。

## 为什么远端粘贴的是之前的旧内容？

扩展剪贴板是异步流程。RiftDesk 会等 `Provide` 发完再发粘贴快捷键，服务端不响应时有超时兜底。升级后请 `Ctrl+F5` 强制刷新；同时确认服务端支持 Extended Clipboard。用 Raycast / Tinycast 切换剪贴板历史时，最新的 `paste` 事件会使旧的焦点读取失效。

## 可以粘贴图片吗？

可以，但需要服务端支持 RFB Extended Clipboard 的 DIB 格式（例如 UltraVNC）。本机图片会转成 DIB 并通过 Provide 发送；远端复制的 DIB 图片会转成 PNG 写入本机剪贴板。图片按位图数据发送，不是文件路径。

## 远端复制为什么没有写入本机剪贴板？

剪贴板 API 需要安全上下文：使用 `https://` 或 `http://localhost`。如果浏览器拒绝静默写入，点击页面或按一次键即可重试；部分浏览器写入图片时需要明确用户手势。

## 点状光标是什么？

有些 VNC 服务端不发送光标更新，或发送透明光标。RiftDesk 会绘制一个点状光标作为兜底，默认开启，可在会话面板关闭，或用 `?showdotcursor=0` 关闭。

## 画质选项如何工作？

**画质** 选择器会调整 RFB 的 quality 与 compression 伪编码：

| 档位 | qualityLevel | compressionLevel |
| --- | --- | --- |
| 流畅 | 2 | 4 |
| 均衡 | 6 | 2 |
| 高清 | 9 | 0 |

连接中可切换，并保存在 `localStorage`。

## 可以切换界面语言吗？

可以。首页或控制台提供 **中文 / EN** 开关，选择保存在 `localStorage` 的 `riftdesk.language`，默认中文。

## 源码在哪里？

`https://github.com/vincent-clan/riftdesk` — 仓库包含 Nuxt 应用、VNC 核心、测试、README 与本文档。
