<script setup lang="ts">
import { onMounted } from 'vue'

const { lang, t } = useRiftI18n()

onMounted(() => {
  const footer = document.querySelector('footer.closing')
  const main = document.querySelector('main#__nuxt')
  if (footer && main && main.parentNode) {
    main.parentNode.insertBefore(footer, main.nextSibling)
  }
})

useHead(() => ({
  htmlAttrs: {
    lang: lang.value === 'zh' ? 'zh-CN' : 'en',
    'data-type': 'software',
    'data-radius': 'sharp',
    'data-buttons': 'pill',
    'data-motion': '',
  },
  title: t('meta.title'),
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
    { name: 'description', content: t('meta.description') },
    { name: 'site-kind', content: 'software' },
    { name: 'page-type', content: 'software' },
    { name: 'theme-color', content: '#f4efe5' },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: t('meta.ogTitle') },
    { property: 'og:description', content: t('meta.ogDescription') },
    { property: 'og:image', content: '/share.jpg' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Epilogue:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'stylesheet', href: '/assets/system.css' },
    { rel: 'stylesheet', href: '/assets/ui/cards.css' },
    { rel: 'stylesheet', href: '/assets/motion/motion.css' },
    { rel: 'stylesheet', href: '/assets/layout/layout.css' },
    { rel: 'stylesheet', href: '/css/landing.css' },
    { rel: 'modulepreload', href: '/assets/moments/moments.js' },
    { rel: 'modulepreload', href: '/assets/moments/lib.js' },
    { rel: 'modulepreload', href: '/assets/moments/word-highlight/moment.js' },
  ],
  script: [
    { key: 'm-enter', innerHTML: "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)" },
    { key: 'mo-js', innerHTML: "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)" },
    { key: 'system-js', type: 'module', src: '/assets/system.js', tagPosition: 'bodyClose' },
    { key: 'motion-js', type: 'module', src: '/assets/motion/motion.js', tagPosition: 'bodyClose' },
    { key: 'layout-js', type: 'module', src: '/assets/layout/layout.js', tagPosition: 'bodyClose' },
  ],
}))
</script>

<template>
  <Teleport to="body">
    <header class="nav">
      <div class="wrap nav__bar">
        <a class="skip-link" href="#top">{{ t('nav.skip') }}</a>
        <a class="nav__logo" href="#top">
          <span class="rd-logo" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M3 24 11 4h8l-4 10h7L10 30H3l6-6Z" fill="currentColor"/><path d="m20 6 9 0-5 9h-6l2-4Z" fill="currentColor" opacity=".55"/></svg></span>
          RiftDesk
        </a>
        <nav class="nav__links" :aria-label="t('nav.main')">
          <div class="nav__item">
            <a class="nav__link" href="#transport">
              {{ t('nav.product') }}
              <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </a>
            <div class="nav__menu">
              <div class="wrap grid">
                <div class="menu-col span-3">
                  <p class="t-label">{{ t('nav.session') }}</p>
                  <a href="#transport">{{ t('nav.transport') }}<span>{{ t('nav.transportSub') }}</span></a>
                  <a href="#clipboard">{{ t('nav.clipboard') }}<span>{{ t('nav.clipboardSub') }}</span></a>
                </div>
                <div class="menu-col span-3">
                  <p class="t-label">{{ t('nav.controls') }}</p>
                  <a href="#clipboard">{{ t('nav.pasteShortcut') }}<span>{{ t('nav.pasteShortcutSub') }}</span></a>
                  <a href="#faq">{{ t('nav.selfHost') }}<span>{{ t('nav.selfHostSub') }}</span></a>
                </div>
                <a class="menu-card span-3 start-10" href="/console">
                  <div class="panel rd-menu-panel">
                    <span class="rd-menu-kicker">{{ t('nav.consoleKicker') }}</span>
                    <span class="rd-menu-big">{{ t('nav.consoleConnect') }}</span>
                    <span class="rd-menu-bar" aria-hidden="true"></span>
                    <span class="rd-menu-ok">{{ t('nav.consoleReady') }}</span>
                  </div>
                  <span class="t-card">{{ t('nav.openConsole') }}</span>
                  <span class="t-small muted">{{ t('nav.consoleSub') }}</span>
                </a>
              </div>
            </div>
          </div>
          <div class="nav__item"><a class="nav__link" href="#transport">{{ t('nav.transport') }}</a></div>
          <div class="nav__item"><a class="nav__link" href="#clipboard">{{ t('nav.clipboard') }}</a></div>
          <div class="nav__item"><a class="nav__link" href="#faq">{{ t('nav.faq') }}</a></div>
        </nav>
        <div class="nav__actions">
          <GithubLink tone="light" />
          <LangSwitch tone="light" />
          <a class="btn btn--primary" href="/console">{{ t('nav.openConsole') }}</a>
        </div>
        <button class="nav__toggle" type="button" aria-expanded="false" :aria-label="t('nav.menu')">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </div>
    </header>
  </Teleport>

  <section class="hero hero--centred" id="top" data-enter aria-labelledby="hero-h">
    <div class="wrap">
      <div class="hero-text">
        <div class="hero__c">
          <span class="pill"><span>{{ t('hero.pill') }}</span></span>
          <h1 id="hero-h" :aria-label="t('hero.title')">{{ t('hero.title') }}</h1>
          <p class="hero__lead">{{ t('hero.lead') }}</p>
          <div class="btn-row">
            <a class="btn btn--primary" href="/console">{{ t('hero.primary') }}</a>
            <a class="btn btn--secondary" href="#transport">{{ t('hero.secondary') }}</a>
          </div>
        </div>
        <div class="hero__window" role="img" :aria-label="t('hero.aria')">
          <div class="ly-piece rd-hero-window" data-visual aria-hidden="true"><RiftConsole preview /></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="transport" aria-labelledby="transport-h">
    <div class="wrap">
      <div class="grid">
        <div class="span-5 stack-5">
          <h2 id="transport-h">{{ t('transport.title') }} <span class="muted">{{ t('transport.muted') }}</span></h2>
          <p class="t-lead" v-html="t('transport.lead')"></p>
          <dl class="rd-factlist">
            <div><dt>{{ t('transport.fact1Label') }}</dt><dd>{{ t('transport.fact1Text') }}</dd></div>
            <div><dt>{{ t('transport.fact2Label') }}</dt><dd>{{ t('transport.fact2Text') }}</dd></div>
            <div><dt>{{ t('transport.fact3Label') }}</dt><dd>{{ t('transport.fact3Text') }}</dd></div>
          </dl>
          <a class="link" href="#clipboard">{{ t('transport.clipboardLink') }}</a>
        </div>
        <div class="frame frame--split span-6 start-7 rd-diagram-frame">
          <div class="rd-diagram-wrap rd-wire" data-ui role="img" :aria-label="t('wire.aria')">
            <div class="rd-wire__rail" aria-hidden="true"><span></span><span></span></div>
            <div class="rd-wire__node rd-wire__node--browser">
              <span class="rd-wire__icon"><img src="/assets/icons/ui-monitor.svg" alt="" width="24" height="24" loading="lazy"></span>
              <strong>{{ t('wire.browser') }}</strong>
              <small>RFB 3.8</small>
            </div>
            <div class="rd-wire__node rd-wire__node--nuxt">
              <span class="rd-wire__icon"><img src="/assets/icons/ui-server.svg" alt="" width="24" height="24" loading="lazy"></span>
              <strong>{{ t('wire.server') }}</strong>
              <small>{{ t('wire.serverSub') }}</small>
            </div>
            <div class="rd-wire__node rd-wire__node--vnc">
              <span class="rd-wire__icon"><img src="/assets/icons/ui-hard-drive.svg" alt="" width="24" height="24" loading="lazy"></span>
              <strong>{{ t('wire.vnc') }}</strong>
              <small>{{ t('wire.vncSub') }}</small>
            </div>
            <p class="rd-wire__scope">{{ t('wire.scope') }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section g2" id="clipboard" aria-labelledby="clipboard-h">
    <div class="wrap">
      <div class="group">
        <div class="section-head">
          <h2 id="clipboard-h">{{ t('clipboard.title') }} <span class="muted">{{ t('clipboard.muted') }}</span></h2>
          <p class="rd-cta-line"><a class="link" href="/console">{{ t('clipboard.try') }}</a></p>
        </div>
        <div class="grid">
          <article class="card card--row card--open span-6">
            <h3>{{ t('clipboard.card1Title') }}</h3>
            <p>{{ t('clipboard.card1Body') }}</p>
            <div class="panel rd-panel" data-ui role="img" :aria-label="t('clipboard.card1Aria')">
              <div class="rd-frag rd-pipe">
                <div class="rd-frag__bar"><span class="rd-frag__dots"><i></i><i></i><i></i></span><b>{{ t('clipboard.barHandoff') }}</b><span>RFB 3.8</span></div>
                <div class="rd-pipe__rows">
                  <div class="rd-pipe__row"><span class="rd-pipe__step">{{ t('clipboard.rowLocal') }}</span><span class="rd-pipe__detail">{{ t('clipboard.rowLocalSub') }}</span><span class="rd-pipe__tag">{{ t('clipboard.rowLocalTag') }}</span></div>
                  <div class="rd-pipe__row is-on"><span class="rd-pipe__step">{{ t('clipboard.rowNotify') }}</span><span class="rd-pipe__detail">{{ t('clipboard.rowNotifySub') }}</span><span class="rd-pipe__tag">{{ t('clipboard.rowNotifyTag') }}</span></div>
                  <div class="rd-pipe__row"><span class="rd-pipe__step">{{ t('clipboard.rowProvide') }}</span><span class="rd-pipe__detail">{{ t('clipboard.rowProvideSub') }}</span><span class="rd-pipe__tag">{{ t('clipboard.rowProvideTag') }}</span></div>
                  <div class="rd-pipe__row is-last"><span class="rd-pipe__step">{{ t('clipboard.rowPaste') }}</span><span class="rd-pipe__detail">{{ t('clipboard.rowPasteSub') }}</span><span class="rd-pipe__tag">{{ t('clipboard.rowPasteTag') }}</span></div>
                </div>
                <div class="rd-pipe__foot"><span>{{ t('clipboard.footLocal') }}</span><span>{{ t('clipboard.footRemote') }}</span></div>
              </div>
            </div>
          </article>
          <article class="card card--row card--open span-6">
            <h3>{{ t('clipboard.card2Title') }}</h3>
            <p>{{ t('clipboard.card2Body') }}</p>
            <div class="panel rd-panel" data-ui role="img" :aria-label="t('clipboard.card2Aria')">
              <div class="rd-frag rd-encode">
                <div class="rd-frag__bar"><span class="rd-frag__dots"><i></i><i></i><i></i></span><b>{{ t('clipboard.barEncoding') }}</b><span>{{ t('clipboard.tagNoTextBox') }}</span></div>
                <div class="rd-encode__switch"><span class="is-on">UTF-8</span><span>GBK</span></div>
                <div class="rd-encode__bytes"><b>中文</b><span>{{ t('clipboard.encodingBytesSub') }}</span></div>
                <div class="rd-encode__legend"><span>UTF-8 <b>e4 b8 ad e6 96 87</b></span><span>GBK <b>d6 d0 ce c4</b></span></div>
                <p class="rd-encode__note">{{ t('clipboard.encodingNote') }}</p>
              </div>
            </div>
          </article>
        </div>
      </div>
      <div class="grid">
        <article class="card card--row card--open span-6">
          <h3>{{ t('clipboard.card3Title') }}</h3>
          <p>{{ t('clipboard.card3Body') }}</p>
          <div class="panel rd-panel" data-ui role="img" :aria-label="t('clipboard.card3Aria')">
            <div class="rd-frag rd-copyfrag">
              <div class="rd-frag__bar"><span class="rd-frag__dots"><i></i><i></i><i></i></span><b>{{ t('clipboard.barRemoteClipboard') }}</b><span>{{ t('clipboard.remoteIncoming') }}</span></div>
              <div class="rd-copyfrag__row"><span>{{ t('clipboard.rowFromRemote') }}</span><b>{{ t('clipboard.rowFromRemoteValue') }}</b><span class="rd-copyfrag__tag">{{ t('clipboard.rowFromRemoteTag') }}</span></div>
              <div class="rd-copyfrag__arrow" aria-hidden="true">↓</div>
              <div class="rd-copyfrag__dest"><span class="rd-copyfrag__check">✓</span><div><b>{{ t('clipboard.rowThisComputer') }}</b><span>{{ t('clipboard.rowThisComputerSub') }}</span></div><span class="rd-copyfrag__tag">{{ t('clipboard.rowThisComputerTag') }}</span></div>
              <p>{{ t('clipboard.noMenu') }}</p>
            </div>
          </div>
        </article>
        <article class="card card--row card--open span-6">
          <h3>{{ t('clipboard.card4Title') }}</h3>
          <p>{{ t('clipboard.card4Body') }}</p>
          <div class="panel rd-panel" data-ui role="img" :aria-label="t('clipboard.card4Aria')">
            <div class="rd-frag rd-osfrag">
              <div class="rd-frag__bar"><span class="rd-frag__dots"><i></i><i></i><i></i></span><b>{{ t('clipboard.barPasteShortcut') }}</b><span>{{ t('clipboard.detected') }}</span></div>
              <div class="rd-osfrag__row"><span>{{ t('clipboard.rowUltraVNC') }}</span><span class="rd-osfrag__os">{{ t('clipboard.rowUltraVNCOS') }}</span><span class="rd-osfrag__key">Ctrl+V</span></div>
              <div class="rd-osfrag__row is-mac"><span>{{ t('clipboard.rowARD') }}</span><span class="rd-osfrag__os">{{ t('clipboard.rowARDOS') }}</span><span class="rd-osfrag__key">Cmd+V</span></div>
              <div class="rd-osfrag__row"><span>{{ t('clipboard.rowLinux') }}</span><span class="rd-osfrag__os">{{ t('clipboard.rowLinuxOS') }}</span><span class="rd-osfrag__key">Ctrl+V</span></div>
              <p class="rd-osfrag__note">{{ t('clipboard.unknownNote') }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section statement ground-inverse" id="why" data-moment="word-highlight" :aria-label="t('why.aria')">
    <div class="wrap">
      <p class="t-label">{{ t('why.label') }}</p>
      <p class="mo-wh__text" v-html="t('why.text')"></p>
    </div>
  </section>

  <section class="section" id="faq" aria-labelledby="faq-h">
    <div class="wrap">
      <div class="grid">
        <div class="span-5 stack-5">
          <h2 id="faq-h">{{ t('faq.title') }} <span class="muted">{{ t('faq.muted') }}</span></h2>
          <p class="t-lead">{{ t('faq.lead') }}</p>
          <div class="rd-faq-visual" data-ui role="img" :aria-label="t('faq.visualAria')">
            <div class="rd-frag rd-faqfrag">
              <div class="rd-frag__bar"><span class="rd-frag__dots"><i></i><i></i><i></i></span><b>{{ t('faq.barChecklist') }}</b><span>RFB 3.8</span></div>
              <div class="rd-faqfrag__row"><span>{{ t('faq.rowWebSocket') }}</span><b>/ws</b><i>✓</i></div>
              <div class="rd-faqfrag__row"><span>{{ t('faq.rowTarget') }}</span><b>{{ t('faq.rowTargetValue') }}</b><i>✓</i></div>
              <div class="rd-faqfrag__row"><span>{{ t('faq.rowClipboard') }}</span><b>UTF-8 / GBK</b><i>✓</i></div>
            </div>
          </div>
        </div>
        <div class="span-6 start-7 faq">
          <div class="faq__item">
            <h3>{{ t('faq.q1') }}</h3>
            <p v-html="t('faq.a1')"></p>
          </div>
          <div class="faq__item">
            <h3>{{ t('faq.q2') }}</h3>
            <p v-html="t('faq.a2')"></p>
          </div>
          <div class="faq__item">
            <h3>{{ t('faq.q3') }}</h3>
            <p v-html="t('faq.a3')"></p>
          </div>
          <div class="faq__item">
            <h3>{{ t('faq.q4') }}</h3>
            <p v-html="t('faq.a4')"></p>
          </div>
          <div class="faq__item">
            <h3>{{ t('faq.q5') }}</h3>
            <p v-html="t('faq.a5')"></p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <Teleport to="body">
    <footer class="footer closing footer--statement" id="contact" aria-labelledby="close-h">
      <div class="wrap">
        <div class="closing__cta close--word">
          <div class="section-head--split">
            <div>
              <h2 id="close-h">{{ t('footer.closeTitle') }}</h2>
              <p class="t-lead">{{ t('footer.closeLead') }}</p>
            </div>
            <a class="btn btn--primary" href="/console">{{ t('footer.closeButton') }}</a>
          </div>
          <p class="close__word" aria-hidden="true">RiftDesk</p>
        </div>
        <div class="closing__links">
          <div class="grid">
            <div class="span-4 stack-4">
              <a class="nav__logo" href="#top">
                <span class="rd-logo" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M3 24 11 4h8l-4 10h7L10 30H3l6-6Z" fill="currentColor"/><path d="m20 6 9 0-5 9h-6l2-4Z" fill="currentColor" opacity=".55"/></svg></span>
                RiftDesk
              </a>
              <p class="footer__lede">{{ t('footer.lede') }}</p>
              <LangSwitch tone="light" />
            </div>
            <div class="span-2 footer__col">
              <h3>{{ t('footer.product') }}</h3>
              <ul>
                <li><a href="#transport">{{ t('footer.transport') }}</a></li>
                <li><a href="#clipboard">{{ t('footer.clipboard') }}</a></li>
                <li><a href="/console">{{ t('footer.console') }}</a></li>
              </ul>
            </div>
            <div class="span-2 footer__col">
              <h3>{{ t('footer.consoleHeading') }}</h3>
              <ul>
                <li><a href="/console">{{ t('footer.connect') }}</a></li>
                <li><a href="/console?clipboard_encoding=gbk">{{ t('footer.gbkMode') }}</a></li>
                <li><a href="#faq">{{ t('footer.selfHost') }}</a></li>
              </ul>
            </div>
            <div class="span-2 footer__col">
              <h3>{{ t('footer.details') }}</h3>
              <ul>
                <li><a href="#why">{{ t('footer.why') }}</a></li>
                <li><a href="#faq">{{ t('footer.faq') }}</a></li>
                <li><a href="#top">{{ t('footer.top') }}</a></li>
              </ul>
            </div>
            <div class="span-2 footer__col">
              <h3>{{ t('footer.protocol') }}</h3>
              <ul>
                <li><a href="#transport">{{ t('footer.rfb') }}</a></li>
                <li><a href="#clipboard">{{ t('footer.encodings') }}</a></li>
                <li><a href="#faq">{{ t('footer.clipboard') }}</a></li>
              </ul>
            </div>
          </div>
          <div class="footer__legal">
            <span>&copy; 2026 RiftDesk</span>
            <GithubLink tone="light" />
          </div>
        </div>
      </div>
    </footer>
  </Teleport>
</template>
