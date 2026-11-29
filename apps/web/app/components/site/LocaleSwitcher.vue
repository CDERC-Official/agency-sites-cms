<script setup lang="ts">
const { locale, locales, localeLabels, setLocale, showLanguageSwitcher } = useLocale()
</script>

<template>
  <div
    v-if="showLanguageSwitcher"
    class="flex items-center gap-1 border-l border-default/60 pl-2 sm:pl-3"
    role="group"
    aria-label="Language"
  >
    <UButton
      v-for="code in locales"
      :key="code"
      :variant="locale === code ? 'soft' : 'ghost'"
      :color="locale === code ? 'primary' : 'neutral'"
      size="xs"
      :aria-pressed="locale === code"
      :aria-label="localeLabels[code]"
      @click="setLocale(code)"
    >
      {{ localeLabels[code] }}
    </UButton>
  </div>
</template>
