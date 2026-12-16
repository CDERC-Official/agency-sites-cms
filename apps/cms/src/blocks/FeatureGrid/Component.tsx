import React from 'react'

import type { FeatureGridBlock as FeatureGridBlockProps, Media } from '@/payload-types'

import { Media as MediaComponent } from '@/components/Media'
import { cn } from '@/utilities/ui'

const columnClassName: Record<NonNullable<FeatureGridBlockProps['columns']>, string> = {
  '2': 'md:grid-cols-2',
  '3': 'md:grid-cols-2 lg:grid-cols-3',
  '4': 'md:grid-cols-2 lg:grid-cols-4',
}

export const FeatureGridBlock: React.FC<FeatureGridBlockProps> = ({ columns, features }) => {
  if (!features?.length) return null

  const gridCols = columnClassName[columns || '3'] || columnClassName['3']

  return (
    <div className="container my-16">
      <div className={cn('grid grid-cols-1 gap-10', gridCols)}>
        {features.map((feature, index) => {
          const icon = typeof feature.icon === 'object' ? (feature.icon as Media | null) : null

          return (
            <article className="flex flex-col gap-4" key={feature.id || index}>
              {icon && (
                <MediaComponent
                  className="h-12 w-12"
                  imgClassName="h-12 w-12 object-contain"
                  resource={icon}
                  size="thumbnail"
                />
              )}
              <h3 className="text-xl font-semibold tracking-tight">{feature.title}</h3>
              {feature.description && (
                <p className="leading-7 text-muted-foreground">{feature.description}</p>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
