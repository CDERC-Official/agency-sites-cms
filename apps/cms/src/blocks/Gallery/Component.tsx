'use client'

import React, { useCallback, useMemo, useState } from 'react'

import type { GalleryBlock as GalleryBlockProps, Media } from '@/payload-types'

import { Media as MediaComponent } from '@/components/Media'
import { cn } from '@/utilities/ui'

export const GalleryBlock: React.FC<GalleryBlockProps> = ({ enableLightbox = true, items }) => {
  const images = useMemo(
    () =>
      (items || [])
        .map((item) => (typeof item.media === 'object' ? (item.media as Media) : null))
        .filter((media): media is Media => Boolean(media)),
    [items],
  )

  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const activeImage = images[activeIndex] || null

  const openLightbox = useCallback(
    (index: number) => {
      if (!enableLightbox) return
      setActiveIndex(index)
      setLightboxOpen(true)
    },
    [enableLightbox],
  )

  const showPrevious = useCallback(() => {
    if (!images.length) return
    setActiveIndex((current) => (current - 1 + images.length) % images.length)
  }, [images.length])

  const showNext = useCallback(() => {
    if (!images.length) return
    setActiveIndex((current) => (current + 1) % images.length)
  }, [images.length])

  if (!images.length) return null

  return (
    <div className="container my-16">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image, index) => (
          <button
            aria-label={image.alt || `Gallery image ${index + 1}`}
            className={cn(
              'group relative aspect-square overflow-hidden bg-muted text-left',
              enableLightbox ? 'cursor-zoom-in' : 'cursor-default',
            )}
            key={image.id || index}
            onClick={() => openLightbox(index)}
            type="button"
          >
            <MediaComponent
              className="h-full w-full"
              fill
              imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              resource={image}
            />
          </button>
        ))}
      </div>

      {lightboxOpen && activeImage && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded bg-background"
            onClick={(event) => event.stopPropagation()}
          >
            <MediaComponent
              className="max-h-[80vh] w-full"
              imgClassName="max-h-[80vh] w-full object-contain"
              resource={activeImage}
            />
            <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
              <p className="truncate text-sm text-muted-foreground">
                {activeImage.alt || `Image ${activeIndex + 1} of ${images.length}`}
              </p>
              <div className="flex items-center gap-2">
                {images.length > 1 && (
                  <>
                    <button
                      aria-label="Previous image"
                      className="rounded border border-border px-3 py-1 text-sm"
                      onClick={showPrevious}
                      type="button"
                    >
                      Prev
                    </button>
                    <button
                      aria-label="Next image"
                      className="rounded border border-border px-3 py-1 text-sm"
                      onClick={showNext}
                      type="button"
                    >
                      Next
                    </button>
                  </>
                )}
                <button
                  aria-label="Close lightbox"
                  className="rounded border border-border px-3 py-1 text-sm"
                  onClick={() => setLightboxOpen(false)}
                  type="button"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
