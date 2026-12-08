<script setup lang="ts">
import { tenantHasCollection } from '@liskof-digital/types'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { tenant } = useTenant()
const { getTeamBySlug } = usePayload()
const { locale, localePath } = useLocale()

if (!tenantHasCollection(tenant.value, 'team')) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const { data: member } = await useAsyncData(
  () => `team-${locale.value}-${slug.value}`,
  () => getTeamBySlug(slug.value),
  { watch: [slug, locale] },
)

if (!member.value) {
  throw createError({ statusCode: 404, statusMessage: 'Team member not found' })
}

useCmsSeoMeta(() =>
  member.value
    ? { meta: member.value.meta, title: member.value.name, ogType: 'website' }
    : null,
)
</script>

<template>
  <UContainer v-if="member" class="flex min-h-screen flex-col gap-8 py-20">
    <div class="flex flex-col gap-4">
      <UButton :to="localePath('/team')" variant="link" color="primary" size="sm">
        ← Team
      </UButton>
      <div class="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,16rem)_1fr] md:items-start">
        <div class="aspect-[4/5] overflow-hidden bg-muted md:max-w-64">
          <CmsMedia
            v-if="member.photo && typeof member.photo === 'object'"
            :resource="member.photo"
            class="h-full w-full"
            img-class="h-full w-full object-cover"
          />
        </div>
        <div class="flex flex-col gap-4">
          <h1 class="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            {{ member.name }}
          </h1>
          <p v-if="member.role" class="text-lg text-muted">{{ member.role }}</p>
          <CmsRichText v-if="member.bio" :data="member.bio" class="max-w-2xl" />
        </div>
      </div>
    </div>
  </UContainer>
</template>
