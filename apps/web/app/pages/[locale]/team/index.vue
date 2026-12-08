<script setup lang="ts">
import { tenantHasCollection } from '@liskof-digital/types'

const { tenant } = useTenant()
const { getTeam } = usePayload()
const { locale, localePath } = useLocale()

if (!tenantHasCollection(tenant.value, 'team')) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const { data, error, pending } = await useAsyncData(
  () => `team-list-${locale.value}`,
  () => getTeam(),
  { watch: [locale] },
)

const members = computed(() => data.value?.docs ?? [])

useSeoMeta({
  title: 'Team',
  description: 'Meet the team.',
})
</script>

<template>
  <UContainer class="flex min-h-screen flex-col gap-10 py-20">
    <div class="flex flex-col gap-4">
      <UButton :to="localePath('/')" variant="link" color="primary" size="sm">
        ← Home
      </UButton>
      <h1 class="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Team</h1>
      <p class="max-w-2xl text-lg text-muted">People behind the work.</p>
    </div>

    <p v-if="pending" class="text-muted">Loading team…</p>
    <UAlert
      v-else-if="error"
      color="error"
      variant="subtle"
      title="Could not load team"
      description="Could not load team members from Payload CMS."
    />
    <p v-else-if="!members.length" class="text-muted">No team members yet.</p>
    <ul v-else class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="member in members" :key="member.id" class="flex flex-col gap-3">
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
            <h2 class="font-display text-xl font-semibold tracking-tight text-highlighted group-hover:text-primary">
              {{ member.name }}
            </h2>
            <p v-if="member.role" class="text-sm text-muted">{{ member.role }}</p>
          </div>
        </NuxtLink>
      </li>
    </ul>
  </UContainer>
</template>
