import type { CollectionConfig, Field, GroupField } from 'payload'

import { anyone } from '@/access/anyone'
import { superAdminOrTenantAdminAccess } from '@/access/superAdminOrTenantAdmin'
import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

function optionalLinkField(
  options: Parameters<typeof link>[0],
): GroupField {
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

export const Header: CollectionConfig = {
  slug: 'header',
  labels: {
    singular: 'Header',
    plural: 'Header',
  },
  access: {
    create: superAdminOrTenantAdminAccess,
    delete: superAdminOrTenantAdminAccess,
    read: anyone,
    update: superAdminOrTenantAdminAccess,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 8,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
    optionalLinkField({
      appearances: false,
      overrides: {
        name: 'cta',
        label: 'Call to action',
        admin: {
          description: 'Optional header CTA (e.g. Donate).',
        },
      },
    }),
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
