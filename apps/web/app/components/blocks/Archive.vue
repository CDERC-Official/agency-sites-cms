<script setup lang="ts">
import type {
  ArchiveBlock,
  CmsEvent,
  CmsPost,
  CmsTeam,
} from '@liskof-digital/types'
import { computed } from 'vue'
import CmsCollectionArchive from '../cms/CollectionArchive.vue'
import CmsRichText from '../cms/RichText.vue'

const props = defineProps<{
  id?: string | null
  introContent?: ArchiveBlock['introContent']
  populateBy?: ArchiveBlock['populateBy']
  relationTo?: ArchiveBlock['relationTo']
  categories?: ArchiveBlock['categories']
  limit?: ArchiveBlock['limit']
  selectedDocs?: ArchiveBlock['selectedDocs']
}>()

const { getPosts, getEvents, getTeam } = usePayload()
const { locale, localePath } = useLocale()

const relationTo = computed(() => props.relationTo || 'posts')

const categoryIds = computed(() =>
  (props.categories || [])
    .map((category) => (typeof category === 'object' ? category.id : category))
    .filter((id): id is number => typeof id === 'number'),
)

const { data } = await useAsyncData(
  () =>
    `archive-${locale.value}-${props.id || 'block'}-${props.populateBy}-${relationTo.value}-${props.limit}-${categoryIds.value.join(',')}`,
  async () => {
    if (props.populateBy === 'selection') {
      const posts: CmsPost[] = []
      const events: CmsEvent[] = []
      const team: CmsTeam[] = []

      for (const doc of props.selectedDocs || []) {
        if (typeof doc.value !== 'object' || !doc.value) continue
        if (doc.relationTo === 'events') events.push(doc.value as CmsEvent)
        else if (doc.relationTo === 'team') team.push(doc.value as CmsTeam)
        else posts.push(doc.value as CmsPost)
      }

      const selectedRelation =
        events.length && !posts.length && !team.length
          ? ('events' as const)
          : team.length && !posts.length && !events.length
            ? ('team' as const)
            : ('posts' as const)

      return { relationTo: selectedRelation, posts, events, team }
    }

    const limit = props.limit || 10

    if (relationTo.value === 'events') {
      const result = await getEvents({
        depth: 1,
        limit,
        select: {
          id: true,
          title: true,
          slug: true,
          startDate: true,
          location: true,
          meta: true,
        },
      })
      return { relationTo: 'events' as const, posts: [], events: result.docs, team: [] }
    }

    if (relationTo.value === 'team') {
      const result = await getTeam({
        depth: 1,
        limit,
        select: {
          id: true,
          name: true,
          slug: true,
          role: true,
          photo: true,
          meta: true,
        },
      })
      return { relationTo: 'team' as const, posts: [], events: [], team: result.docs }
    }

    const result = await getPosts({
      depth: 1,
      limit,
      ...(categoryIds.value.length
        ? {
            where: {
              categories: {
                in: categoryIds.value,
              },
            },
          }
        : {}),
      select: {
        id: true,
        title: true,
        slug: true,
        publishedAt: true,
        meta: true,
        categories: true,
      },
    })

    return { relationTo: 'posts' as const, posts: result.docs, events: [], team: [] }
  },
  { watch: [locale] },
)

function formatEventDate(value?: string | null) {
  if (!value) return null
  return new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' })
}
</script>

<template>
  <section :id="id ? `block-${id}` : undefined" class="flex flex-col gap-10">
    <UContainer v-if="introContent" class="max-w-3xl">
      <CmsRichText :data="introContent" />
    </UContainer>

    <CmsCollectionArchive v-if="data?.posts?.length" :posts="data.posts" />

    <UContainer v-if="data?.events?.length">
      <ul class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="event in data.events" :key="event.id" class="flex flex-col gap-2">
          <UButton
            :to="localePath(`/events/${event.slug}`)"
            variant="link"
            color="primary"
            class="justify-start px-0 text-xl font-medium"
          >
            {{ event.title }}
          </UButton>
          <p v-if="formatEventDate(event.startDate)" class="text-sm text-muted">
            {{ formatEventDate(event.startDate) }}
          </p>
          <p v-if="event.location" class="text-sm text-muted">{{ event.location }}</p>
          <p v-if="event.meta?.description" class="text-muted">{{ event.meta.description }}</p>
        </li>
      </ul>
    </UContainer>

    <UContainer v-if="data?.team?.length">
      <ul class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="member in data.team" :key="member.id">
          <NuxtLink :to="localePath(`/team/${member.slug}`)" class="group flex flex-col gap-3">
            <div class="aspect-[4/5] overflow-hidden bg-muted">
              <CmsMedia
                v-if="member.photo && typeof member.photo === 'object'"
                :resource="member.photo"
                class="h-full w-full"
                img-class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div class="flex flex-col gap-1">
              <h3 class="font-display text-xl font-semibold tracking-tight text-highlighted group-hover:text-primary">
                {{ member.name }}
              </h3>
              <p v-if="member.role" class="text-sm text-muted">{{ member.role }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </UContainer>
  </section>
</template>
