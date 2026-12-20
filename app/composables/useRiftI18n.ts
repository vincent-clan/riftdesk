import { onMounted } from 'vue'
import { messages, type RiftLang } from '~/i18n/messages'

const STORAGE_KEY = 'riftdesk.language'

export function useRiftLanguage() {
  const lang = useState<RiftLang>('riftdesk-lang', () => 'zh')

  function applyHtmlLang() {
    if (import.meta.client) {
      document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en'
    }
  }

  function setLang(value: RiftLang) {
    lang.value = value
    if (import.meta.client) {
      try { localStorage.setItem(STORAGE_KEY, value) } catch { /* storage may be blocked */ }
      applyHtmlLang()
    }
  }

  onMounted(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'zh' || saved === 'en') lang.value = saved
    } catch { /* storage may be blocked */ }
    applyHtmlLang()
  })

  return { lang, setLang }
}

export function useRiftI18n() {
  const { lang, setLang } = useRiftLanguage()

  function t(key: string, vars?: Record<string, string | number>) {
    let text = messages[lang.value][key] ?? messages.en[key] ?? key
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value))
      }
    }
    return text
  }

  return { lang, setLang, t }
}
