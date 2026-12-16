<script setup lang="ts">
import type { GalleryBlock, CmsMedia } from '@liskof-digital/types'
import { computed, ref } from 'vue'

const props = defineProps<{
  id?: string | null
  enableLightbox?: GalleryBlock['enableLightbox']
  items?: GalleryBlock['items']
}>()

const images = computed(() =>
  (props.items || [])
    .map((item) => (typeof item.media === 'object' ? item.media : null))
    .filter((media): media is CmsMedia => Boolean(media)),
)

const lightboxOpen = ref(false)
const activeIndex = ref(0)

const activeImage = computed(() => images.value[activeIndex.value] || null)

function openLightbox(index: number) {
  if (!props.enableLightbox) return
  activeIndex.value = index
  lightboxOpen.value = true
}

function showPrevious() {
  if (!images.value.length) return
  activeIndex.value = (activeIndex.value - 1 + images.value.length) % images.value.length
}

function showNext() {
  if (!images.value.length) return
  activeIndex.value = (activeIndex.value + 1) % images.value.length
}
</script>

<template>
  <section :id="id ? `block-${id}` : undefined">
    <UContainer>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <component
          :is="enableLightbox ? 'button' : 'div'"
          v-for="(image, index) in images"
          :key="image.id || index"
          :type="enableLightbox ? 'button' : undefined"
          class="group relative aspect-square overflow-hidden bg-muted text-left"
          :class="enableLightbox ? 'cursor-zoom-in' : 'cursor-default'"
          :aria-label="enableLightbox ? image.alt || `Gallery image ${index + 1}` : undefined"
          @click="openLightbox(index)"
        >
          <CmsMedia
            :resource="image"
            class="h-full w-full"
            img-class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </component>
      </div>
    </UContainer>

    <UModal v-model:open="lightboxOpen" :ui="{ content: 'max-w-5xl p-0 sm:p-0' }">
      <template #content>
        <div v-if="activeImage" class="relative bg-default">
          <CmsMedia
            :resource="activeImage"
            class="max-h-[80vh] w-full"
            img-class="max-h-[80vh] w-full object-contain"
          />
          <div class="flex items-center justify-between gap-3 border-t border-default px-4 py-3">
            <p class="truncate text-sm text-muted">
              {{ activeImage.alt || `Image ${activeIndex + 1} of ${images.length}` }}
            </p>
            <div class="flex items-center gap-2">
              <UButton
                v-if="images.length > 1"
                color="neutral"
                variant="ghost"
                size="sm"
                aria-label="Previous image"
                @click="showPrevious"
              >
                Prev
              </UButton>
              <UButton
                v-if="images.length > 1"
                color="neutral"
                variant="ghost"
                size="sm"
                aria-label="Next image"
                @click="showNext"
              >
                Next
              </UButton>
              <UButton
                color="neutral"
                variant="soft"
                size="sm"
                aria-label="Close lightbox"
                @click="lightboxOpen = false"
              >
                Close
              </UButton>
            </div>
          </div>
        </div>
      </template>
    </UModal>
  </section>
</template>
