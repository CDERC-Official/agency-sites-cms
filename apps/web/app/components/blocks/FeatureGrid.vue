<script setup lang="ts">
import type { FeatureGridBlock, CmsMedia } from '@liskof-digital/types'
import { computed } from 'vue'

const props = defineProps<{
  id?: string | null
  columns?: FeatureGridBlock['columns']
  features?: FeatureGridBlock['features']
}>()

const gridClass = computed(() => {
  switch (props.columns) {
    case '2':
      return 'sm:grid-cols-2'
    case '4':
      return 'sm:grid-cols-2 lg:grid-cols-4'
    case '3':
    default:
      return 'sm:grid-cols-2 lg:grid-cols-3'
  }
})

function featureIcon(icon: number | CmsMedia | null | undefined) {
  return typeof icon === 'object' ? icon : null
}
</script>

<template>
  <section :id="id ? `block-${id}` : undefined">
    <UContainer>
      <div class="grid grid-cols-1 gap-10" :class="gridClass">
        <article
          v-for="(feature, index) in features || []"
          :key="feature.id || index"
          class="flex flex-col gap-4"
        >
          <CmsMedia
            v-if="featureIcon(feature.icon)"
            :resource="featureIcon(feature.icon)!"
            class="h-12 w-12"
            img-class="h-12 w-12 object-contain"
            size="thumbnail"
          />
          <h3 class="font-display text-xl font-semibold tracking-tight text-highlighted">
            {{ feature.title }}
          </h3>
          <p v-if="feature.description" class="text-muted leading-7">
            {{ feature.description }}
          </p>
        </article>
      </div>
    </UContainer>
  </section>
</template>
