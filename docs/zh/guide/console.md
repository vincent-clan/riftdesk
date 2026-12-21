# 控制台与画质

`/console` 控制台整合连接表单、剪贴板控制、画质档位、快捷键与远程画布。

## 会话面板

| 字段 | 用途 |
| --- | --- |
| **Host** | VNC 服务端主机名或 IP，默认取 `VNC_HOST`（通常为 `127.0.0.1`）。 |
| **Port** | VNC 服务端端口，默认 `5900`，支持 1–65535 任意端口。 |
| **剪贴板** | 标准 cut text 使用 UTF-8 或 GBK。 |
| **画质** | 流畅、均衡、高清三档预设。 |
| **密码** | 可选；服务端要求 VNC 认证时发送。 |
| **共享会话** | 允许服务端保留其他已连接客户端。 |
| **仅查看** | 只显示远端桌面，不向远端发送输入。 |
| **显示点状光标** | 服务端不发送光标或光标透明时显示兜底点状指针，默认开启。 |

## 画质档位

画质档位调整 RFB 的 `qualityLevel` 与 `compressionLevel` 伪编码。连接中切换会立即生效，并保存到 `localStorage` 的 `riftdesk.quality`。

| 档位 | `qualityLevel` | `compressionLevel` | 适用场景 |
| --- | --- | --- | --- |
| **流畅（低画质）** | 2 | 4 | 带宽紧张、优先响应速度。 |
| **均衡** | 6 | 2 | 多数局域网与远程会话的默认值。 |
| **高清（高画质）** | 9 | 0 | 更看重画质、带宽充足。 |

不识别 JPEG / quality 伪编码的服务端仍按原有 raw / RRE / Hextile 行为工作；画质预设不会改变 RFB 协议版本。

## 侧栏布局

点击左侧面板右上角的箭头按钮可收起侧栏，把完整宽度留给远程画布；收起后舞台左上角会保留展开按钮。状态保存在 `localStorage` 的 `riftdesk.sidebarCollapsed`。

## 快捷键与常用按键

- **粘贴**：在浏览器中按 `Ctrl+V` 或 `Cmd+V`。RiftDesk 根据握手线索识别远端系统，Windows / Linux 发送 `Ctrl+V`，macOS 发送 `Cmd+V`。
- **常用按键**：屏幕上的 `Ctrl`、`Alt`、`Meta`、`Tab`、`Esc`、`Del` 与 `Ctrl + Alt + Del`。
- **全屏**：切换控制台画布全屏模式。
- **修饰键释放**：断开连接或触发粘贴时会释放仍按住的修饰键，避免卡键。

## URL 参数

控制台设置可通过 URL 传入：

| 参数 | 值 | 作用 |
| --- | --- | --- |
| `host` | 主机名或 IP | 初始 VNC 主机。 |
| `port` | 1–65535 | 初始 VNC 端口。 |
| `clipboard_encoding` | `utf-8`、`gbk` | 标准 cut text 的剪贴板编码；`encoding` 为别名。 |
| `quality` | `smooth`、`balanced`、`high` | 初始画质档位。 |
| `showdotcursor` | `0`/`1`、`false`/`true`、`off`/`on` | 点状光标兜底开关。 |

示例：

```text
http://localhost:9000/console?host=192.168.1.20&port=5901&clipboard_encoding=gbk&quality=smooth
```

## 本地设置

控制台会把偏好保存到 `localStorage`：

| Key | 值 |
| --- | --- |
| `riftdesk.quality` | `smooth`、`balanced`、`high` |
| `riftdesk.clipboardEncoding` | `utf-8`、`gbk` |
| `riftdesk.showDotCursor` | `true`、`false` |
| `riftdesk.sidebarCollapsed` | `true`、`false` |
| `riftdesk.language` | `zh`、`en` |

控制台和首页的语言切换都使用 `riftdesk.language`，默认中文。

## 界面语言

首页导航、页脚或控制台顶栏中的 **中文 / EN** 开关可切换语言。页面会立即更新 `<html lang>`、标题和标签；选择在刷新后保持。
