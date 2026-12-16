<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { getPostBySlug } = usePayload()
const { locale, localePath } = useLocale()

const { data: post } = await useAsyncData(
  () => `post-${locale.value}-${slug.value}`,
  () => getPostBySlug(slug.value),
  { watch: [slug, locale] },
)

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found' })
}

useCmsSeoMeta(() =>
  post.value
    ? { meta: post.value.meta, title: post.value.title, ogType: 'article' }
    : null,
)
</script>

<template>
  <UContainer v-if="post" class="flex min-h-screen flex-col gap-8 py-20">
    <div class="flex flex-col gap-4">
      <UButton :to="localePath('/posts')" variant="link" color="primary" size="sm">
        ← Posts
      </UButton>
      <h1 class="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{{ post.title }}</h1>
      <p v-if="post.publishedAt" class="text-sm text-muted">
        {{ new Date(post.publishedAt).toLocaleDateString() }}
      </p>
    </div>
    <p v-if="post.meta?.description" class="max-w-2xl text-lg leading-8 text-muted">
      {{ post.meta.description }}
    </p>
    <CmsRichText v-if="post.content" :data="post.content" class="max-w-3xl" />
  </UContainer>
</template>
