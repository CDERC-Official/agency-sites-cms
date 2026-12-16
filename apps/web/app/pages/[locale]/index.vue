<script setup lang="ts">
const { getPageBySlug } = usePayload()
const { locale } = useLocale()

const { data: page } = await useAsyncData(
  () => `page-${locale.value}-home`,
  () => getPageBySlug('home'),
  { watch: [locale] },
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useCmsSeoMeta(() =>
  page.value
    ? { meta: page.value.meta, title: page.value.title, ogType: 'website' }
    : null,
)
</script>

<template>
  <article v-if="page" class="min-h-screen pb-24">
    <HeroesRenderHero :hero="page.hero" />
    <BlocksRenderBlocks :blocks="page.layout" />
  </article>
</template>
