<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'

const props = defineProps<{ preview?: boolean }>()

type QualityPreset = 'smooth' | 'balanced' | 'high'
const QUALITY_PRESETS: Record<QualityPreset, { qualityLevel: number, compressionLevel: number }> = {
  smooth: { qualityLevel: 2, compressionLevel: 4 },
  balanced: { qualityLevel: 6, compressionLevel: 2 },
  high: { qualityLevel: 9, compressionLevel: 0 },
}

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useRiftI18n()

const host = ref('127.0.0.1')
const port = ref('5900')
const password = ref('')
const shared = ref(true)
const viewOnly = ref(false)
const showDotCursor = ref(true)
const encoding = ref<'utf-8' | 'gbk'>('utf-8')
const quality = ref<QualityPreset>('balanced')

const status = ref<'idle' | 'connecting' | 'connected' | 'error'>('idle')
const statusMessageKey = ref('ready')
const statusParams = ref<Record<string, string | number>>({})
const statusMessage = computed(() => t(`c.${statusMessageKey.value}`, statusParams.value))
const desktopName = ref('')
const remoteOS = ref('unknown')
const lastClipboard = ref('')
const clipToast = ref('')
const showPasswordPrompt = ref(false)
const promptTypes = ref<string[]>([])
const promptUsername = ref('')
const promptPassword = ref('')
const fullscreen = ref(false)
const sidebarCollapsed = ref(false)

const viewportRef = ref<HTMLElement | null>(null)
const shellRef = ref<HTMLElement | null>(null)
const rfb = shallowRef<any>(null)

const sticky = reactive({ ctrl: false, alt: false, meta: false })

const isPreview = computed(() => !!props.preview)
const connected = computed(() => status.value === 'connected')
const busy = computed(() => status.value === 'connecting')

const displayHost = computed(() => isPreview.value ? '127.0.0.1' : host.value)
const displayPort = computed(() => isPreview.value ? '5900' : port.value)
const displayEncoding = computed(() => isPreview.value ? 'UTF-8' : encoding.value.toUpperCase())
const displayQuality = computed(() => {
  const preset = isPreview.value ? 'balanced' : quality.value
  if (preset === 'smooth') return t('c.qualitySmooth')
  if (preset === 'high') return t('c.qualityHigh')
  return t('c.qualityBalanced')
})
const displayOS = computed(() => {
  const os = isPreview.value ? 'windows' : remoteOS.value
  if (os === 'windows') return 'Windows'
  if (os === 'linux') return 'Linux'
  if (os === 'macos') return 'macOS'
  return t('c.os.detecting')
})
const shortcutLabel = computed(() => {
  const os = isPreview.value ? 'windows' : remoteOS.value
  if (os === 'macos') return 'Cmd+V'
  return 'Ctrl+V'
})
const statusLabel = computed(() => {
  if (isPreview.value) return t('c.status.live')
  if (status.value === 'connecting') return t('c.status.connecting')
  if (status.value === 'connected') return t('c.status.connected')
  if (status.value === 'error') return t('c.status.error')
  return t('c.status.standby')
})
const statusDetail = computed(() => isPreview.value ? t('c.status.sessionPreview') : statusMessage.value)

function setStatus(key: string, params: Record<string, string | number> = {}) {
  statusMessageKey.value = key
  statusParams.value = params
}
const clipboardPreview = computed(() => {
  if (!lastClipboard.value) return ''
  const flat = lastClipboard.value.replace(/\s+/g, ' ')
  return flat.length > 32 ? flat.slice(0, 32) + '…' : flat
})

let toastTimer: ReturnType<typeof setTimeout> | undefined

function toast(message: string) {
  clipToast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { clipToast.value = '' }, 2800)
}

function readQuerySetup() {
  const qHost = route.query.host
  const qPort = route.query.port
  const qEncoding = route.query.clipboard_encoding || route.query.encoding
  if (typeof qHost === 'string' && qHost.trim()) host.value = qHost.trim()
  else if (typeof config.public.vncHost === 'string') host.value = config.public.vncHost
  if (typeof qPort === 'string' && qPort) port.value = qPort
  else if (config.public.vncPort) port.value = String(config.public.vncPort)
  if (qEncoding === 'gbk' || qEncoding === 'utf-8') encoding.value = qEncoding
  else {
    try {
      const saved = localStorage.getItem('riftdesk.clipboardEncoding')
      if (saved === 'gbk' || saved === 'utf-8') encoding.value = saved
    } catch { /* storage may be blocked */ }
  }
  const qDotCursor = route.query.showdotcursor
  if (qDotCursor === '0' || qDotCursor === 'false' || qDotCursor === 'off') showDotCursor.value = false
  else if (qDotCursor === '1' || qDotCursor === 'true' || qDotCursor === 'on') showDotCursor.value = true
  else {
    try {
      const saved = localStorage.getItem('riftdesk.showDotCursor')
      if (saved === 'false') showDotCursor.value = false
    } catch { /* storage may be blocked */ }
  }
  const qQuality = route.query.quality
  if (qQuality === 'smooth' || qQuality === 'balanced' || qQuality === 'high') quality.value = qQuality
  else {
    try {
      const saved = localStorage.getItem('riftdesk.quality')
      if (saved === 'smooth' || saved === 'balanced' || saved === 'high') quality.value = saved
    } catch { /* storage may be blocked */ }
  }
}

function releaseSticky() {
  if (!rfb.value || !connected.value) return
  for (const [name, info] of Object.entries({
    ctrl: [0xFFE3, 'ControlLeft'],
    alt: [0xFFE9, 'AltLeft'],
    meta: [0xFFEB, 'MetaLeft'],
  })) {
    if (sticky[name as keyof typeof sticky]) {
      try { rfb.value.sendKey(info[0], info[1], false) } catch { /* ignore */ }
      sticky[name as keyof typeof sticky] = false
    }
  }
}

function disconnect() {
  releaseSticky()
  if (rfb.value) {
    const client = rfb.value
    rfb.value = null
    try { client.disconnect() } catch { /* ignore */ }
  }
  status.value = 'idle'
  setStatus('sessionClosed')
  desktopName.value = ''
  remoteOS.value = 'unknown'
  showPasswordPrompt.value = false
}

async function connect() {
  if (isPreview.value) return
  if (rfb.value) disconnect()

  const targetHost = host.value.trim()
  const targetPort = Number(port.value)
  if (!targetHost || /\s/.test(targetHost)) {
    status.value = 'error'
    setStatus('enterHost')
    return
  }
  if (!Number.isInteger(targetPort) || targetPort < 1 || targetPort > 65535) {
    status.value = 'error'
    setStatus('enterPort')
    return
  }
  if (!viewportRef.value) return

  status.value = 'connecting'
  setStatus('opening', { host: targetHost, port: targetPort })
  desktopName.value = ''
  remoteOS.value = 'unknown'

  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  const wsUrl = `${protocol}//${location.host}/ws?host=${encodeURIComponent(targetHost)}&port=${targetPort}`

  try {
    const { default: RFB } = await import('~/vnc/core/rfb.js')
    viewportRef.value.innerHTML = ''
    const client = new RFB(viewportRef.value, wsUrl, {
      credentials: password.value ? { password: password.value } : {},
      shared: shared.value,
      clipboardEncoding: encoding.value,
    })
    client.scaleViewport = true
    client.viewOnly = viewOnly.value
    client.showDotCursor = showDotCursor.value
    const preset = QUALITY_PRESETS[quality.value]
    client.qualityLevel = preset.qualityLevel
    client.compressionLevel = preset.compressionLevel
    rfb.value = client

    client.addEventListener('connect', () => {
      status.value = 'connected'
      setStatus('connected')
      remoteOS.value = client.remoteOS || 'unknown'
      desktopName.value = client._fbName || ''
      nextTick(() => { try { client.focus({ preventScroll: true }) } catch { /* ignore */ } })
    })

    client.addEventListener('disconnect', (event: CustomEvent) => {
      if (rfb.value === client) {
        rfb.value = null
        releaseSticky()
        status.value = 'idle'
        setStatus(event.detail?.clean ? 'sessionClosed' : 'connectionClosed')
        remoteOS.value = 'unknown'
        showPasswordPrompt.value = false
      }
    })

    client.addEventListener('desktopname', (event: CustomEvent) => {
      desktopName.value = event.detail?.name || ''
    })

    client.addEventListener('remoteos', (event: CustomEvent) => {
      remoteOS.value = event.detail?.os || 'unknown'
    })

    client.addEventListener('credentialsrequired', (event: CustomEvent) => {
      const types: string[] = event.detail?.types || ['password']
      if (types.length === 1 && types[0] === 'password' && password.value) {
        client.sendCredentials({ password: password.value })
        return
      }
      promptTypes.value = types
      promptUsername.value = ''
      promptPassword.value = ''
      showPasswordPrompt.value = true
    })

    client.addEventListener('securityfailure', (event: CustomEvent) => {
      const reason = event.detail?.reason
      if (reason) setStatus('authFailedReason', { reason })
      else setStatus('authFailed')
      toast(statusMessage.value)
    })

    client.addEventListener('clipboard', (event: CustomEvent) => {
      lastClipboard.value = event.detail?.text || ''
      toast(t('c.clipboardReceived'))
    })

    client.addEventListener('clipboardimage', (event: CustomEvent) => {
      const written = event.detail?.written !== false
      toast(t(written ? 'c.clipboardImageReceived' : 'c.clipboardImageQueued'))
    })

    client.addEventListener('clipboardimageerror', () => {
      toast(t('c.clipboardImageUnsupported'))
    })

    client.addEventListener('bell', () => {
      toast(t('c.bell'))
    })
  } catch (error: any) {
    status.value = 'error'
    setStatus('openFailed')
    if (error?.message) toast(error.message)
  }
}

function submitCredentials() {
  if (!rfb.value) return
  const creds: Record<string, string> = { password: promptPassword.value }
  if (promptTypes.value.includes('username')) creds.username = promptUsername.value
  if (promptTypes.value.includes('target')) creds.target = 'vnc'
  try {
    rfb.value.sendCredentials(creds)
    password.value = promptPassword.value
    showPasswordPrompt.value = false
  } catch {
    toast(t('c.credentialsFailed'))
  }
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

function focusRemote() {
  if (rfb.value && connected.value) {
    try { rfb.value.focus({ preventScroll: true }) } catch { /* ignore */ }
  }
}

function toggleModifier(name: 'ctrl' | 'alt' | 'meta') {
  if (!rfb.value || !connected.value) return
  const map = {
    ctrl: [0xFFE3, 'ControlLeft'],
    alt: [0xFFE9, 'AltLeft'],
    meta: [0xFFEB, 'MetaLeft'],
  } as const
  const next = !sticky[name]
  sticky[name] = next
  try { rfb.value.sendKey(map[name][0], map[name][1], next) } catch { /* ignore */ }
}

function sendTap(keysym: number, code: string) {
  if (!rfb.value || !connected.value) return
  try { rfb.value.sendKey(keysym, code, true); rfb.value.sendKey(keysym, code, false) } catch { /* ignore */ }
}

function sendCtrlAltDel() {
  if (!rfb.value || !connected.value) return
  try { rfb.value.sendCtrlAltDel() } catch { /* ignore */ }
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await shellRef.value?.requestFullscreen()
  } catch { /* ignore */ }
}

function onFullscreenChange() {
  fullscreen.value = !!document.fullscreenElement
}

watch(encoding, (value) => {
  try { localStorage.setItem('riftdesk.clipboardEncoding', value) } catch { /* ignore */ }
  if (rfb.value) rfb.value.clipboardEncoding = value
})

watch(viewOnly, (value) => {
  if (rfb.value) rfb.value.viewOnly = value
})

watch(showDotCursor, (value) => {
  try { localStorage.setItem('riftdesk.showDotCursor', value ? 'true' : 'false') } catch { /* ignore */ }
  if (rfb.value) rfb.value.showDotCursor = value
})

watch(quality, (value) => {
  try { localStorage.setItem('riftdesk.quality', value) } catch { /* ignore */ }
  if (!rfb.value) return
  const preset = QUALITY_PRESETS[value]
  rfb.value.qualityLevel = preset.qualityLevel
  rfb.value.compressionLevel = preset.compressionLevel
})

watch(sidebarCollapsed, (value) => {
  if (isPreview.value) return
  try { localStorage.setItem('riftdesk.sidebarCollapsed', value ? 'true' : 'false') } catch { /* ignore */ }
})

onMounted(() => {
  if (!isPreview.value) {
    readQuerySetup()
    try {
      if (localStorage.getItem('riftdesk.sidebarCollapsed') === 'true') sidebarCollapsed.value = true
    } catch { /* ignore */ }
  }
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  if (toastTimer) clearTimeout(toastTimer)
  if (rfb.value) {
    const client = rfb.value
    rfb.value = null
    try { client.disconnect() } catch { /* ignore */ }
  }
})
</script>

<template>
  <div ref="shellRef" class="rd-console" :class="{ 'rd-console--preview': isPreview, 'rd-console--live': connected }" :data-ui="isPreview ? '' : undefined" :aria-hidden="isPreview ? 'true' : undefined">
    <header class="rd-topbar">
      <div class="rd-brand">
        <span class="rd-brand__mark" aria-hidden="true">
          <svg viewBox="0 0 32 32"><path d="M3 24 11 4h8l-4 10h7L10 30H3l6-6Z" fill="currentColor"/><path d="m20 6 9 0-5 9h-6l2-4Z" fill="currentColor" opacity=".55"/></svg>
        </span>
        <span class="rd-brand__name">RiftDesk</span>
        <span class="rd-brand__tag">{{ t('c.badge') }}</span>
      </div>
      <div class="rd-topmeta">
        <span class="rd-status" :data-state="isPreview ? 'connected' : status">
          <i aria-hidden="true"></i>{{ statusLabel }}
        </span>
        <span class="rd-target">{{ displayHost }}:{{ displayPort }}</span>
        <span v-if="desktopName" class="rd-desktop">{{ desktopName }}</span>
      </div>
      <div class="rd-os">
        <GithubLink v-if="!isPreview" tone="dark" />
        <LangSwitch v-if="!isPreview" tone="dark" />
        <span class="rd-os__label">{{ t('c.os') }}</span>
        <strong>{{ displayOS }}</strong>
        <span class="rd-shortcut">{{ shortcutLabel }}</span>
      </div>
    </header>

    <div class="rd-body" :class="{ 'rd-body--side-collapsed': sidebarCollapsed && !isPreview }">
      <aside v-show="!sidebarCollapsed || isPreview" id="rd-side" class="rd-side">
        <button v-if="!isPreview" type="button" class="rd-side-toggle" :aria-label="t('c.collapseSidebar')" :title="t('c.collapseSidebar')" aria-controls="rd-side" :aria-expanded="!sidebarCollapsed" @click="toggleSidebar">
          <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M11 4 6 9l5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <section class="rd-block rd-block--session">
          <h3 class="rd-block__title"><i class="rd-cut" aria-hidden="true"></i>{{ t('c.session') }}</h3>
          <template v-if="!isPreview">
            <label class="rd-field"><span>{{ t('c.host') }}</span><input v-model="host" type="text" inputmode="url" autocomplete="off" spellcheck="false" :disabled="connected || busy" placeholder="127.0.0.1"></label>
            <div class="rd-field-row">
              <label class="rd-field"><span>{{ t('c.port') }}</span><input v-model="port" type="text" inputmode="numeric" autocomplete="off" :disabled="connected || busy" placeholder="5900"></label>
              <label class="rd-field"><span>{{ t('c.clipboard') }}</span>
                <select v-model="encoding" :disabled="busy" :aria-label="t('c.selectEncoding')">
                  <option value="utf-8">UTF-8</option>
                  <option value="gbk">GBK</option>
                </select>
              </label>
            </div>
            <label class="rd-field"><span>{{ t('c.quality') }}</span>
              <select v-model="quality" :disabled="busy" :aria-label="t('c.selectQuality')">
                <option value="smooth">{{ t('c.qualitySmooth') }}</option>
                <option value="balanced">{{ t('c.qualityBalanced') }}</option>
                <option value="high">{{ t('c.qualityHigh') }}</option>
              </select>
            </label>
            <label class="rd-field"><span>{{ t('c.password') }}</span><input v-model="password" type="password" autocomplete="current-password" :disabled="connected || busy" :placeholder="t('c.passwordPlaceholder')"></label>
            <div class="rd-checks">
              <label><input v-model="shared" type="checkbox" :disabled="connected || busy"> {{ t('c.shared') }}</label>
              <label><input v-model="viewOnly" type="checkbox" :disabled="busy"> {{ t('c.viewOnly') }}</label>
              <label><input v-model="showDotCursor" type="checkbox" :disabled="busy"> {{ t('c.dotCursor') }}</label>
            </div>
            <button v-if="!connected" class="btn btn--primary rd-connect" type="button" :disabled="busy" @click="connect">
              {{ busy ? t('c.connecting') : t('c.connect') }}
            </button>
            <button v-else class="btn btn--secondary rd-connect" type="button" @click="disconnect">{{ t('c.disconnect') }}</button>
          </template>
          <template v-else>
            <dl class="rd-facts">
              <div><dt>{{ t('c.host') }}</dt><dd>127.0.0.1</dd></div>
              <div><dt>{{ t('c.port') }}</dt><dd>5900</dd></div>
              <div><dt>{{ t('c.clipboard') }}</dt><dd>{{ displayEncoding }}</dd></div>
              <div><dt>{{ t('c.quality') }}</dt><dd>{{ displayQuality }}</dd></div>
              <div><dt>{{ t('c.transport') }}</dt><dd>{{ t('c.transportValue') }}</dd></div>
            </dl>
            <div class="rd-preview-chip"><i></i>{{ t('c.connectedLocal') }}</div>
          </template>
        </section>

        <section class="rd-block rd-block--clipboard">
          <h3 class="rd-block__title"><i class="rd-cut" aria-hidden="true"></i>{{ t('c.clipboard') }}</h3>
          <p class="rd-copy">{{ t('c.pasteHint', { key: shortcutLabel }) }}</p>
          <div class="rd-chiprow">
            <span class="rd-chip">{{ t('c.encoding') }} <b>{{ displayEncoding }}</b></span>
            <span class="rd-chip">{{ t('c.remote') }} <b>{{ displayOS }}</b></span>
          </div>
          <p v-if="clipboardPreview" class="rd-clip-preview">{{ t('c.lastCopy', { text: clipboardPreview }) }}</p>
          <p v-else class="rd-clip-preview">{{ t('c.noRemoteCopy') }}</p>
          <p v-if="isPreview" class="rd-tiny">{{ t('c.previewTiny') }}</p>
        </section>

        <section class="rd-block rd-block--keys">
          <h3 class="rd-block__title"><i class="rd-cut" aria-hidden="true"></i>{{ t('c.extraKeys') }}</h3>
          <div class="rd-keygrid">
            <template v-if="!isPreview">
              <button type="button" class="rd-key" :aria-pressed="sticky.ctrl" :disabled="!connected" @click="toggleModifier('ctrl')">Ctrl</button>
              <button type="button" class="rd-key" :aria-pressed="sticky.alt" :disabled="!connected" @click="toggleModifier('alt')">Alt</button>
              <button type="button" class="rd-key" :aria-pressed="sticky.meta" :disabled="!connected" @click="toggleModifier('meta')">Meta</button>
              <button type="button" class="rd-key" :disabled="!connected" @click="sendTap(0xFF09, 'Tab')">Tab</button>
              <button type="button" class="rd-key" :disabled="!connected" @click="sendTap(0xFF1B, 'Escape')">Esc</button>
              <button type="button" class="rd-key" :disabled="!connected" @click="sendTap(0xFFFF, 'Delete')">Del</button>
              <button type="button" class="rd-key rd-key--wide" :disabled="!connected" @click="sendCtrlAltDel">Ctrl + Alt + Del</button>
              <button type="button" class="rd-key rd-key--wide" :disabled="!connected" @click="toggleFullscreen">{{ fullscreen ? t('c.window') : t('c.fullscreen') }}</button>
            </template>
            <template v-else>
              <span class="rd-key">Ctrl</span><span class="rd-key">Alt</span><span class="rd-key">Meta</span><span class="rd-key">Tab</span><span class="rd-key">Esc</span><span class="rd-key">Del</span>
            </template>
          </div>
        </section>

        <div class="rd-sidefoot">
          <span>{{ t('c.sidefootLeft') }}</span><span>{{ t('c.sidefootRight') }}</span>
        </div>
      </aside>

      <section class="rd-stage" :data-state="isPreview ? 'connected' : status">
        <button v-if="!isPreview && sidebarCollapsed" type="button" class="rd-side-open" :aria-label="t('c.expandSidebar')" :title="t('c.expandSidebar')" aria-controls="rd-side" :aria-expanded="false" @click="toggleSidebar">
          <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M7 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="rd-stage__deco" aria-hidden="true"></div>

        <template v-if="isPreview">
          <div class="rd-preview-frame">
            <div class="rd-preview-frame__bar">
              <span><i></i><i></i><i></i></span>
              <b>{{ t('c.previewDesktop') }}</b>
              <span>1280 × 800</span>
            </div>
            <div class="rd-preview-frame__screen">
              <img src="/demo/remote-desktop.png" :alt="t('c.previewAlt')" width="1280" height="800">
            </div>
          </div>
        </template>

        <template v-else>
          <div v-if="!connected" class="rd-standby">
            <p class="rd-standby__kicker">{{ t('c.standbyKicker') }}</p>
            <h2 class="rd-standby__title">{{ t('c.standbyTitle') }}</h2>
            <p class="rd-standby__copy">{{ t('c.standbyCopy1') }} <code>/ws</code> {{ t('c.standbyCopy2') }}</p>
            <div class="rd-standby__facts">
              <div><b>{{ t('c.fact1Label') }}</b><span>{{ t('c.fact1Text') }}</span></div>
              <div><b>{{ t('c.fact2Label') }}</b><span>{{ t('c.fact2Text') }}</span></div>
              <div><b>{{ t('c.fact3Label') }}</b><span>{{ t('c.fact3Text') }}</span></div>
            </div>
            <p v-if="status === 'error'" class="rd-error" role="alert">{{ statusMessage }}</p>
          </div>
          <div ref="viewportRef" v-show="connected" class="rd-viewport" @click="focusRemote"></div>
        </template>

        <div class="rd-stagebar">
          <span>{{ statusDetail }}</span>
          <span v-if="connected && desktopName">{{ desktopName }}</span>
          <span v-else-if="isPreview">{{ t('c.previewFrame') }}</span>
          <span v-else>{{ t('c.stageHint', { key: shortcutLabel }) }}</span>
        </div>
      </section>
    </div>

    <div v-if="!isPreview && showPasswordPrompt" class="rd-modal" role="dialog" aria-modal="true" aria-labelledby="rd-auth-title">
      <form class="rd-modal__card" @submit.prevent="submitCredentials">
        <p class="rd-standby__kicker">{{ t('c.authKicker') }}</p>
        <h2 id="rd-auth-title">{{ t('c.authTitle') }}</h2>
        <label v-if="promptTypes.includes('username')" class="rd-field"><span>{{ t('c.username') }}</span><input v-model="promptUsername" type="text" autocomplete="username"></label>
        <label class="rd-field"><span>{{ t('c.password') }}</span><input v-model="promptPassword" type="password" autocomplete="current-password" autofocus></label>
        <div class="rd-modal__actions">
          <button class="btn btn--primary" type="submit">{{ t('c.signIn') }}</button>
          <button class="btn btn--secondary" type="button" @click="showPasswordPrompt = false; disconnect()">{{ t('c.cancel') }}</button>
        </div>
      </form>
    </div>

    <div v-if="clipToast" class="rd-toast" role="status">{{ clipToast }}</div>
  </div>
</template>

<style>
.rd-console {
  box-sizing: border-box;
  --rd-black: #0c0b0b;
  --rd-ink: #141211;
  --rd-paper: #f4efe5;
  --rd-paper-2: #e7dfd0;
  --rd-muted: #9b958b;
  --rd-red: #c81f2b;
  --rd-red-soft: #e24a4f;
  --rd-line: rgba(244, 239, 229, 0.16);
  font-family: "Epilogue", system-ui, sans-serif;
  color: var(--rd-paper);
  background: var(--rd-black);
  border: 1px solid rgba(244, 239, 229, 0.22);
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  position: relative;
}
.rd-console * { box-sizing: border-box; }
.rd-topbar {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 16px;
  min-height: 56px;
  padding: 0 18px;
  background: #121010;
  border-bottom: 1px solid var(--rd-line);
  position: relative;
  z-index: 2;
}
.rd-brand { display: flex; align-items: center; gap: 9px; white-space: nowrap; }
.rd-brand__mark { width: 26px; height: 26px; color: var(--rd-red); display: inline-flex; }
.rd-brand__mark svg { width: 100%; height: 100%; }
.rd-brand__name { font-size: 18px; font-weight: 600; letter-spacing: -0.04em; }
.rd-brand__tag { font-size: 10px; font-weight: 500; color: var(--rd-black); background: var(--rd-paper); padding: 3px 6px; border-radius: 2px; letter-spacing: 0.02em; }
.rd-topmeta { display: flex; align-items: center; gap: 10px; justify-content: center; min-width: 0; font-size: 12px; }
.rd-status { display: inline-flex; align-items: center; gap: 7px; padding: 5px 9px; border: 1px solid var(--rd-line); background: rgba(255,255,255,0.04); border-radius: 2px; font-weight: 500; white-space: nowrap; }
.rd-status i { width: 7px; height: 7px; border-radius: 50%; background: var(--rd-muted); display: inline-block; }
.rd-status[data-state="connected"] i { background: #59c27a; box-shadow: 0 0 0 3px rgba(89,194,122,0.16); }
.rd-status[data-state="connecting"] i { background: #e0a64a; }
.rd-status[data-state="error"] i { background: var(--rd-red-soft); }
.rd-target { color: var(--rd-muted); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 11px; white-space: nowrap; }
.rd-desktop { color: var(--rd-paper); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 230px; }
.rd-os { display: flex; align-items: center; gap: 8px; font-size: 11px; white-space: nowrap; }
.rd-os__label { color: var(--rd-muted); }
.rd-os strong { font-weight: 500; }
.rd-shortcut { background: var(--rd-red); color: var(--rd-paper); border-radius: 2px; padding: 3px 7px; font-family: "JetBrains Mono", monospace; font-size: 10px; font-weight: 500; }

 .rd-body { display: grid; grid-template-columns: 264px minmax(0, 1fr); min-height: 0; flex: 1; }
 .rd-body--side-collapsed { grid-template-columns: minmax(0, 1fr); }
 .rd-side { position: relative; background: #100e0e; border-right: 1px solid var(--rd-line); padding: 16px 14px 12px; display: flex; flex-direction: column; gap: 14px; overflow: auto; }
 .rd-side-toggle, .rd-side-open { width: 28px; height: 28px; display: inline-grid; place-items: center; padding: 0; border: 1px solid var(--rd-line); border-radius: 2px; background: #181515; color: var(--rd-muted); cursor: pointer; z-index: 4; }
 .rd-side-toggle { position: absolute; top: 12px; right: 8px; }
 .rd-side-toggle:hover, .rd-side-open:hover { color: var(--rd-paper); border-color: var(--rd-red-soft); }
 .rd-side-toggle:focus-visible, .rd-side-open:focus-visible { outline: 2px solid var(--rd-red-soft); outline-offset: 2px; }
 .rd-side-toggle svg { width: 16px; height: 16px; }
 .rd-side-open { position: absolute; top: 10px; left: 10px; background: rgba(18, 16, 16, 0.88); color: var(--rd-paper); }
 .rd-side-open svg { width: 16px; height: 16px; }
 .rd-side > .rd-block--session .rd-block__title { padding-right: 32px; }
 .rd-stage > .rd-side-open { z-index: 4; }
.rd-block { border-top: 1px solid var(--rd-line); padding-top: 14px; }
.rd-block:first-child { border-top: 0; padding-top: 0; }
.rd-block__title { margin: 0 0 10px; display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--rd-muted); }
.rd-cut { width: 8px; height: 12px; background: var(--rd-red); display: inline-block; clip-path: polygon(35% 0, 100% 0, 65% 100%, 0 100%); }
.rd-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 9px; font-size: 11px; color: var(--rd-muted); }
.rd-field input, .rd-field select { width: 100%; height: 32px; background: #191615; border: 1px solid rgba(244,239,229,0.18); border-radius: 2px; color: var(--rd-paper); padding: 0 9px; font: 12px "JetBrains Mono", monospace; outline: none; }
.rd-field input:focus, .rd-field select:focus { border-color: var(--rd-red-soft); box-shadow: 0 0 0 2px rgba(200,31,43,0.25); }
.rd-field input:disabled, .rd-field select:disabled { opacity: 0.55; }
.rd-field-row { display: grid; grid-template-columns: 0.8fr 1.2fr; gap: 8px; }
.rd-checks { display: flex; flex-wrap: wrap; gap: 8px 12px; margin: 3px 0 12px; font-size: 11px; color: var(--rd-paper); }
.rd-checks label { display: inline-flex; align-items: center; gap: 5px; }
.rd-checks input { accent-color: var(--rd-red); }
.rd-connect { width: 100%; height: 38px; }
.rd-console .btn { border-radius: 2px; font-size: 12px; padding: 0 14px; box-shadow: none; }
.rd-console .btn--primary { background: var(--rd-red); color: var(--rd-paper); border-color: var(--rd-red); }
.rd-console .btn--primary:hover { background: var(--rd-red-soft); }
.rd-console .btn--secondary { background: transparent; color: var(--rd-paper); border-color: rgba(244,239,229,0.35); }
.rd-facts { margin: 0; display: grid; gap: 7px; }
.rd-facts div { display: flex; justify-content: space-between; gap: 10px; font-size: 11px; border-bottom: 1px solid rgba(244,239,229,0.08); padding-bottom: 6px; }
.rd-facts dt { color: var(--rd-muted); }
.rd-facts dd { margin: 0; color: var(--rd-paper); font-family: "JetBrains Mono", monospace; text-align: right; }
.rd-preview-chip { margin-top: 12px; display: flex; align-items: center; gap: 7px; font-size: 11px; color: var(--rd-paper); }
.rd-preview-chip i { width: 7px; height: 7px; border-radius: 50%; background: #59c27a; display: inline-block; }
.rd-copy { margin: 0 0 10px; font-size: 12px; line-height: 1.5; color: #d2ccc1; }
.rd-copy kbd { font-family: "JetBrains Mono", monospace; font-size: 11px; background: rgba(244,239,229,0.1); border: 1px solid var(--rd-line); padding: 1px 5px; border-radius: 2px; color: var(--rd-paper); }
.rd-chiprow { display: flex; flex-wrap: wrap; gap: 6px; }
.rd-chip { font-size: 10px; padding: 4px 7px; border: 1px solid var(--rd-line); border-radius: 2px; color: var(--rd-muted); }
.rd-chip b { color: var(--rd-paper); font-weight: 500; }
.rd-clip-preview { margin: 10px 0 0; font-size: 11px; color: var(--rd-muted); line-height: 1.45; overflow-wrap: anywhere; }
.rd-tiny { margin: 8px 0 0; font-size: 10px; color: #8a847a; line-height: 1.45; }
.rd-keygrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.rd-key { height: 30px; border: 1px solid rgba(244,239,229,0.2); background: #181515; color: var(--rd-paper); border-radius: 2px; font: 11px "JetBrains Mono", monospace; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.rd-key:hover:not(:disabled) { border-color: var(--rd-red-soft); }
.rd-key[aria-pressed="true"] { background: var(--rd-red); border-color: var(--rd-red); }
.rd-key:disabled { opacity: 0.4; cursor: default; }
.rd-key--wide { grid-column: span 3; }
.rd-sidefoot { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--rd-line); display: flex; justify-content: space-between; gap: 8px; color: #777168; font-size: 10px; font-family: "JetBrains Mono", monospace; }

.rd-stage { position: relative; min-width: 0; min-height: 0; background: #0e0c0c; overflow: hidden; display: flex; flex-direction: column; }
.rd-stage__deco { position: absolute; inset: 0; pointer-events: none; overflow: hidden; background-image: radial-gradient(rgba(244,239,229,0.16) 1px, transparent 1.2px); background-size: 11px 11px; opacity: 0.5; }
.rd-stage__deco::before { content: ""; position: absolute; width: 46%; height: 140%; left: -14%; top: -25%; background: rgba(200,31,43,0.16); clip-path: polygon(18% 0, 100% 0, 82% 100%, 0 100%); }
.rd-stage__deco::after { content: ""; position: absolute; width: 13%; height: 140%; right: 4%; top: -25%; background: rgba(200,31,43,0.11); clip-path: polygon(18% 0, 100% 0, 82% 100%, 0 100%); }

.rd-preview-frame { position: relative; z-index: 1; margin: auto; width: min(900px, calc(100% - 32px)); max-width: calc(100% - 24px); border: 1px solid rgba(244,239,229,0.25); background: #161313; box-shadow: 0 24px 70px rgba(0,0,0,0.5); }
.rd-preview-frame__bar { height: 36px; display: flex; align-items: center; gap: 10px; padding: 0 12px; border-bottom: 1px solid var(--rd-line); font-size: 11px; color: var(--rd-muted); }
.rd-preview-frame__bar span:first-child { display: flex; gap: 5px; }
.rd-preview-frame__bar i { width: 7px; height: 7px; border-radius: 50%; background: #514b45; display: block; }
.rd-preview-frame__bar i:first-child { background: var(--rd-red); }
.rd-preview-frame__bar b { font-weight: 500; color: var(--rd-paper); }
.rd-preview-frame__bar span:last-child { margin-left: auto; font-family: "JetBrains Mono", monospace; font-size: 10px; }
.rd-preview-frame__screen { aspect-ratio: 1280 / 760; overflow: hidden; background: #1a1a1a; position: relative; }
.rd-preview-frame__screen::after { content: ""; position: absolute; inset: auto 0 0 0; height: 42px; background: linear-gradient(transparent, rgba(12,11,11,0.72)); pointer-events: none; }
.rd-preview-frame__screen img { width: 100%; height: 100%; object-fit: cover; display: block; }

.rd-standby { position: relative; z-index: 1; padding: clamp(28px, 5vw, 64px); display: flex; flex-direction: column; justify-content: center; min-height: 0; flex: 1; }
.rd-standby__kicker { margin: 0 0 12px; color: var(--rd-red-soft); font-size: 12px; font-weight: 500; letter-spacing: 0.02em; }
.rd-standby__title { margin: 0 0 16px; font-size: clamp(42px, 6vw, 86px); line-height: 0.94; letter-spacing: -0.06em; font-weight: 500; max-width: 720px; }
.rd-standby__copy { margin: 0; max-width: 56ch; color: #d1cbc0; font-size: 16px; line-height: 1.6; }
.rd-standby__copy code { font-family: "JetBrains Mono", monospace; font-size: 0.88em; color: var(--rd-paper); }
.rd-standby__facts { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 0; margin-top: 34px; max-width: 760px; border-top: 1px solid var(--rd-line); }
.rd-standby__facts div { padding: 16px 16px 0 0; border-right: 1px solid var(--rd-line); }
.rd-standby__facts div + div { padding-left: 16px; }
.rd-standby__facts div:last-child { border-right: 0; }
.rd-standby__facts b { display: block; font-size: 34px; line-height: 1; letter-spacing: -0.05em; font-weight: 500; color: var(--rd-paper); }
.rd-standby__facts span { display: block; margin-top: 7px; color: var(--rd-muted); font-size: 12px; line-height: 1.4; }
.rd-error { margin: 22px 0 0; color: #ffb3b0; font-size: 13px; border-left: 3px solid var(--rd-red); padding-left: 10px; }
.rd-viewport { position: relative; z-index: 1; flex: 1; min-height: 0; background: #282828; display: flex; overflow: hidden; }
.rd-viewport > div { width: 100%; height: 100%; min-width: 0; min-height: 0; }
.rd-stagebar { position: relative; z-index: 2; min-height: 34px; padding: 8px 14px; display: flex; justify-content: space-between; gap: 14px; border-top: 1px solid var(--rd-line); background: #0b0a0a; color: #d7d0c4; font-size: 11px; }
.rd-stagebar span:last-child { text-align: right; }
.rd-modal { position: absolute; inset: 0; background: rgba(8,7,7,0.78); display: grid; place-items: center; padding: 24px; z-index: 5; }
.rd-modal__card { width: min(100%, 380px); background: #161313; border: 1px solid rgba(244,239,229,0.26); padding: 24px; display: grid; gap: 4px; }
.rd-modal__card h2 { margin: 0 0 14px; font-size: 26px; line-height: 1.12; letter-spacing: -0.04em; font-weight: 500; }
.rd-modal__actions { display: flex; gap: 8px; margin-top: 8px; }
.rd-modal__actions .btn { height: 38px; flex: 1; }
.rd-toast { position: absolute; z-index: 6; right: 16px; bottom: 48px; background: var(--rd-paper); color: var(--rd-black); border-left: 4px solid var(--rd-red); padding: 9px 12px; font-size: 12px; font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,0.4); }

@media (max-width: 900px) {
  .rd-topbar { grid-template-columns: 1fr auto; padding: 10px 13px; gap: 8px 12px; }
  .rd-topmeta { grid-column: 1 / -1; grid-row: 2; justify-content: flex-start; }
  .rd-brand__tag { display: none; }
  .rd-body { grid-template-columns: 1fr; }
  .rd-side { border-right: 0; border-bottom: 1px solid var(--rd-line); display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px 18px; padding: 14px; overflow: visible; }
  .rd-block { border-top: 1px solid var(--rd-line); padding-top: 12px; }
  .rd-block:first-child { border-top: 0; padding-top: 0; }
  .rd-sidefoot { grid-column: 1 / -1; margin-top: 0; }
  .rd-stage { min-height: 360px; }
  .rd-stage--nothing { min-height: 300px; }
}
@media (max-width: 639px) {
  .rd-console--preview .rd-side { display: none; }
  .rd-side { grid-template-columns: 1fr; }
  .rd-preview-frame { width: calc(100% - 24px); }
  .rd-stagebar { flex-direction: column; gap: 3px; }
  .rd-stagebar span:last-child { text-align: left; }
  .rd-standby { padding: 26px 18px; }
  .rd-standby__facts { grid-template-columns: 1fr; }
  .rd-standby__facts div { border-right: 0; border-bottom: 1px solid var(--rd-line); padding: 12px 0; }
  .rd-standby__facts div + div { padding-left: 0; }
  .rd-os__label { display: none; }
  .rd-os { gap: 6px; }
  .rd-shortcut { display: none; }
}
</style>
