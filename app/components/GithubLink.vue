<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'light' | 'dark' }>(), { tone: 'light' })
const { t } = useRiftI18n()
const GITHUB_URL = 'https://github.com/vincent-clan/riftdesk'
</script>

<template>
  <a
    class="gh-link"
    :class="`gh-link--${tone}`"
    :href="GITHUB_URL"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="t('nav.github')"
    :title="t('nav.github')"
  >
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
    </svg>
  </a>
</template>

<style>
.gh-link {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border: 1px solid currentColor;
  border-radius: 2px;
  color: var(--p-ink, #151311);
  background: transparent;
  transition: transform 180ms cubic-bezier(.2,.7,.2,1), color 180ms ease, border-color 180ms ease, background-color 180ms ease;
}
.gh-link svg { width: 19px; height: 19px; display: block; }
.gh-link:hover { transform: translateY(-2px); color: #c81f2b; border-color: #c81f2b; }
.gh-link:active { transform: translateY(0); }
.gh-link:focus-visible { outline: 2px solid #c81f2b; outline-offset: 2px; }
.gh-link--dark {
  width: 34px;
  height: 34px;
  color: #f4efe5;
  border-color: rgba(244, 239, 229, 0.25);
  background: #181515;
}
.gh-link--dark svg { width: 17px; height: 17px; }
.gh-link--dark:hover { color: #f4efe5; border-color: #c81f2b; background: #c81f2b; }
.gh-link--light { border-color: rgba(21, 19, 17, 0.28); }
@media (prefers-reduced-motion: reduce) {
  .gh-link { transition: none; }
  .gh-link:hover { transform: none; }
}
</style>
