<script setup lang="ts">
const props = withDefaults(defineProps<{ tone?: 'light' | 'dark' }>(), { tone: 'light' })
const { lang, setLang, t } = useRiftI18n()
</script>

<template>
  <div class="lang-switch" :class="`lang-switch--${props.tone}`" role="group" :aria-label="t('lang.label')">
    <button type="button" :class="{ 'is-active': lang === 'zh' }" :aria-pressed="lang === 'zh'" @click="setLang('zh')">{{ t('lang.zh') }}</button>
    <button type="button" :class="{ 'is-active': lang === 'en' }" :aria-pressed="lang === 'en'" @click="setLang('en')">{{ t('lang.en') }}</button>
  </div>
</template>

<style>
.lang-switch {
  --ls-ink: #151311;
  --ls-bg: #f4efe5;
  display: inline-flex;
  align-items: stretch;
  border: 1px solid var(--ls-ink);
  border-radius: 2px;
  overflow: hidden;
  flex: none;
  font-family: "Epilogue", system-ui, sans-serif;
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
}
.lang-switch--dark { --ls-ink: #f4efe5; --ls-bg: #121010; }
.lang-switch button {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--ls-ink);
  padding: 7px 9px;
  min-height: 28px;
  cursor: pointer;
  font: inherit;
  line-height: 1;
}
.lang-switch button + button { border-left: 1px solid var(--ls-ink); }
.lang-switch button.is-active { background: var(--ls-ink); color: var(--ls-bg); }
.lang-switch button:focus-visible { outline: 2px solid #c81f2b; outline-offset: 2px; }
</style>
