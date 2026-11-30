<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { localePath } = useLocale()

await navigateTo(localePath(`/${slug.value}`), { redirectCode: 301 })
</script>

<template>
  <div />
</template>
