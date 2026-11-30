<script setup lang="ts">
const { locale } = useLocale()

await navigateTo(`/${locale.value}`, { redirectCode: 302, replace: true })
</script>

<template>
  <div />
</template>
