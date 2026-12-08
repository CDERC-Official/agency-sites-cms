<script setup lang="ts">
import type { CmsFooter, CmsSiteSettings } from '@liskof-digital/types'
import { getCmsHref } from '@liskof-digital/utils'

defineProps<{
  footer?: CmsFooter | null
  siteSettings?: CmsSiteSettings | null
}>()

const { localePath } = useLocale()

function navHref(link: Parameters<typeof getCmsHref>[0]) {
  const href = getCmsHref(link)
  if (!href) return undefined
  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
    return href
  }
  return localePath(href)
}
</script>

<template>
  <footer class="mt-auto border-t border-default/60 bg-muted/30">
    <UContainer class="flex flex-col gap-8 py-10">
      <div class="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div class="flex flex-col gap-1">
          <NuxtLink
            :to="localePath('/')"
            class="font-display text-base font-semibold tracking-tight text-highlighted"
          >
            {{ siteSettings?.businessName || 'Home' }}
          </NuxtLink>
          <p v-if="siteSettings?.tagline" class="text-sm text-muted">
            {{ siteSettings.tagline }}
          </p>
        </div>

        <nav v-if="footer?.navItems?.length" class="flex flex-wrap items-center gap-2">
          <UButton
            v-for="(item, index) in footer.navItems"
            :key="item.id || index"
            :to="navHref(item.link)"
            :target="item.link.newTab ? '_blank' : undefined"
            :rel="item.link.newTab ? 'noopener noreferrer' : undefined"
            :external="Boolean(item.link.newTab)"
            variant="link"
            color="neutral"
            size="sm"
          >
            {{ item.link.label }}
          </UButton>
        </nav>
      </div>

      <div
        v-if="siteSettings?.contact?.locations?.length"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2"
      >
        <div
          v-for="(location, index) in siteSettings.contact.locations"
          :key="location.id || index"
          class="flex flex-col gap-1 text-sm text-muted"
        >
          <p class="font-medium text-highlighted">{{ location.label }}</p>
          <p v-if="location.address" class="whitespace-pre-line">{{ location.address }}</p>
          <p v-for="(phone, phoneIndex) in location.phones || []" :key="phone.id || phoneIndex">
            {{ phone.number }}
          </p>
          <a
            v-if="location.email"
            :href="`mailto:${location.email}`"
            class="text-highlighted underline-offset-2 hover:underline"
          >
            {{ location.email }}
          </a>
        </div>
      </div>
    </UContainer>
  </footer>
</template>
