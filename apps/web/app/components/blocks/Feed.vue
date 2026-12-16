<script setup lang="ts">
import type { CmsEvent, CmsMedia, CmsPost, FeedBlock, LexicalNode, LexicalRichText } from '@liskof-digital/types'
import { computed } from 'vue'

const props = defineProps<{
  id?: string | null
  layout?: FeedBlock['layout']
  headline?: FeedBlock['headline']
  description?: FeedBlock['description']
  image?: FeedBlock['image']
  link?: FeedBlock['link']
  source?: FeedBlock['source']
  selection?: FeedBlock['selection']
  limit?: FeedBlock['limit']
}>()

const { getPosts, getEvents } = usePayload()
const { locale, localePath } = useLocale()

const source = computed(() => props.source || 'posts')
const selection = computed(() => props.selection || 'latest')
const layout = computed(() => (props.layout === 'grid' ? 'grid' : 'list'))
const limit = computed(() => {
  const value = Number(props.limit ?? 3)
  if (!Number.isFinite(value)) return 3
  return Math.min(9, Math.max(1, Math.trunc(value)))
})

const headerImage = computed(() => (typeof props.image === 'object' && props.image ? props.image : null))
const hasCallToAction = computed(() => {
  const link = props.link
  if (!link) return false
  if (link.label) return true
  if (link.type === 'custom' && link.url) return true
  return Boolean(link.reference)
})

const { data } = await useAsyncData(
  () =>
    `feed-${locale.value}-${props.id || 'block'}-${source.value}-${selection.value}-${limit.value}`,
  async () => {
    const featured =
      selection.value === 'featured'
        ? {
            where: {
              featured: {
                equals: true,
              },
            },
          }
        : {}

    if (source.value === 'events') {
      const result = await getEvents({
        depth: 1,
        limit: limit.value,
        sort: 'startDate',
        ...featured,
        select: {
          id: true,
          title: true,
          slug: true,
          startDate: true,
          location: true,
          heroImage: true,
          content: true,
          meta: true,
        },
      })
      return { source: 'events' as const, posts: [] as CmsPost[], events: result.docs }
    }

    const result = await getPosts({
      depth: 1,
      limit: limit.value,
      sort: '-publishedAt',
      ...featured,
      select: {
        id: true,
        title: true,
        slug: true,
        publishedAt: true,
        heroImage: true,
        content: true,
        meta: true,
      },
    })

    return { source: 'posts' as const, posts: result.docs, events: [] as CmsEvent[] }
  },
  { watch: [locale] },
)

type FeedItem = {
  id: number
  title: string
  href: string
  date: string | null
  detail: string | null
  description: string | null
  image: CmsMedia | null
}

function asMedia(value: number | CmsMedia | null | undefined): CmsMedia | null {
  return value && typeof value === 'object' ? value : null
}

function formatDate(value?: string | null) {
  if (!value) return null
  return new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

function lexicalToText(node: LexicalNode | null | undefined): string {
  if (!node) return ''
  if (node.type === 'text') return node.text || ''
  if (node.type === 'linebreak') return ' '

  const inner = (node.children || []).map((child) => lexicalToText(child)).join('')
  if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'listitem' || node.type === 'quote') {
    return `${inner} `
  }
  return inner
}

function trimText(value: string | null | undefined, max = 300): string | null {
  if (!value) return null
  const text = value.replace(/\s+/g, ' ').trim()
  if (!text) return null
  if (text.length <= max) return text
  return `${text.slice(0, max).trimEnd()}...`
}

function excerpt(doc: { content?: LexicalRichText | null; meta?: { description?: string | null } | null }) {
  return trimText(lexicalToText(doc.content?.root) || doc.meta?.description)
}

function itemImage(doc: { heroImage?: number | CmsMedia | null; meta?: { image?: number | CmsMedia | null } | null }) {
  return asMedia(doc.heroImage) || asMedia(doc.meta?.image)
}

const items = computed<FeedItem[]>(() => {
  if (data.value?.source === 'events') {
    return data.value.events.map((event) => ({
      id: event.id,
      title: event.title,
      href: localePath(`/events/${event.slug}`),
      date: formatDate(event.startDate),
      detail: event.location || null,
      description: excerpt(event),
      image: itemImage(event),
    }))
  }

  return (data.value?.posts || []).map((post) => ({
    id: post.id,
    title: post.title,
    href: localePath(`/posts/${post.slug}`),
    date: formatDate(post.publishedAt),
    detail: null,
    description: excerpt(post),
    image: itemImage(post),
  }))
})
</script>

<template>
  <section :id="id ? `block-${id}` : undefined">
    <UContainer class="flex flex-col gap-10">
      <div
        v-if="headline || description || headerImage || hasCallToAction"
        class="flex flex-col gap-8 md:flex-row md:items-center"
      >
        <CmsMedia
          v-if="headerImage"
          :resource="headerImage"
          class="aspect-[16/10] w-full overflow-hidden bg-muted md:w-80 md:shrink-0"
          img-class="h-full w-full object-cover"
        />
        <div class="flex max-w-2xl flex-col items-start gap-4">
          <h2
            v-if="headline"
            class="font-display text-3xl font-semibold tracking-tight text-highlighted"
          >
            {{ headline }}
          </h2>
          <p v-if="description" class="leading-7 text-muted">{{ description }}</p>
          <CmsLink v-if="link" :link="link" />
        </div>
      </div>

      <ul
        v-if="items.length && layout === 'grid'"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li v-for="item in items" :key="item.id">
          <NuxtLink :to="item.href" class="group block h-full">
            <UCard
              class="h-full transition-colors group-hover:ring-2 group-hover:ring-primary/20"
              :ui="{ body: 'p-0 sm:p-0 flex h-full flex-col' }"
            >
              <div class="relative aspect-[16/10] w-full bg-muted">
                <CmsMedia
                  v-if="item.image"
                  class="h-full w-full"
                  img-class="h-full w-full object-cover"
                  :resource="item.image"
                />
              </div>
              <div class="flex flex-1 flex-col gap-2 p-4">
                <p v-if="item.date" class="text-sm text-muted">{{ item.date }}</p>
                <h3 class="font-display text-xl font-semibold tracking-tight text-highlighted group-hover:text-primary">
                  {{ item.title }}
                </h3>
                <p v-if="item.detail" class="text-sm text-muted">{{ item.detail }}</p>
                <p v-if="item.description" class="text-sm leading-6 text-muted">{{ item.description }}</p>
              </div>
            </UCard>
          </NuxtLink>
        </li>
      </ul>

      <ul v-else-if="items.length" class="flex flex-col divide-y divide-default">
        <li v-for="item in items" :key="item.id">
          <NuxtLink :to="item.href" class="group flex flex-col gap-4 py-6 sm:flex-row sm:items-center">
            <div class="aspect-[16/10] w-full overflow-hidden bg-muted sm:aspect-square sm:w-36 sm:shrink-0">
              <CmsMedia
                v-if="item.image"
                class="h-full w-full"
                img-class="h-full w-full object-cover"
                :resource="item.image"
              />
            </div>
            <div class="flex min-w-0 flex-col gap-2">
              <p v-if="item.date" class="text-sm text-muted">{{ item.date }}</p>
              <h3 class="font-display text-xl font-semibold tracking-tight text-highlighted group-hover:text-primary">
                {{ item.title }}
              </h3>
              <p v-if="item.detail" class="text-sm text-muted">{{ item.detail }}</p>
              <p v-if="item.description" class="text-sm leading-6 text-muted">{{ item.description }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </UContainer>
  </section>
</template>
