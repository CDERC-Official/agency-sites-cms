import type { Block, Field, GroupField } from 'payload'

import { link } from '@/fields/link'

function optionalLinkField(options: Parameters<typeof link>[0]): GroupField {
  const field = link(options) as GroupField

  const unsetRequired = (fields: Field[]) => {
    for (const nested of fields) {
      if ('required' in nested) {
        nested.required = false
      }
      if ('fields' in nested && Array.isArray(nested.fields)) {
        unsetRequired(nested.fields)
      }
    }
  }

  unsetRequired(field.fields)
  return field
}

export const Feed: Block = {
  slug: 'feed',
  interfaceName: 'FeedBlock',
  labels: {
    singular: 'Feed',
    plural: 'Feeds',
  },
  fields: [
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'list',
      options: [
        { label: 'List', value: 'list' },
        { label: 'Grid', value: 'grid' },
      ],
    },
    {
      name: 'headline',
      type: 'text',
      localized: true,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    optionalLinkField({
      appearances: ['default', 'outline'],
      overrides: {
        label: 'Call to action',
      },
    }),
    {
      name: 'source',
      type: 'select',
      defaultValue: 'posts',
      label: 'Source',
      options: [
        { label: 'Posts', value: 'posts' },
        { label: 'Events', value: 'events' },
      ],
    },
    {
      name: 'selection',
      type: 'select',
      defaultValue: 'latest',
      label: 'Selection',
      options: [
        { label: 'Latest', value: 'latest' },
        { label: 'Featured', value: 'featured' },
      ],
      admin: {
        description: 'Latest uses the newest items. Featured uses items marked featured.',
      },
    },
    {
      name: 'limit',
      type: 'number',
      min: 1,
      max: 9,
      defaultValue: 3,
      label: 'Limit',
      admin: {
        step: 1,
        description: 'How many items to show (1–9).',
      },
    },
  ],
}
