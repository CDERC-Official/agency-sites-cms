import type { CollectionSlug, Payload, PayloadRequest, File } from 'payload'

import { contactForm as contactFormData } from './contact-form'
import { contact as contactPageData } from './contact-page'
import { event1 } from './event-1'
import { event2 } from './event-2'
import { home } from './home'
import { image1 } from './image-1'
import { image2 } from './image-2'
import { imageHero1 } from './image-hero-1'
import { post1 } from './post-1'
import { post2 } from './post-2'
import { post3 } from './post-3'

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'posts',
  'events',
  'forms',
  'form-submissions',
  'search',
  'header',
  'footer',
  'site-settings',
]

const categories = ['Technology', 'News', 'Finance', 'Design', 'Software', 'Engineering']

// Next.js revalidation errors are normal when seeding the database without a server running
// i.e. running `yarn seed` locally instead of using the admin UI within an active app
// The app is not running to revalidate the pages and so the API routes are not available
// These error messages can be ignored: `Error hitting revalidate route for...`
export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding database...')

  payload.logger.info(`— Clearing collections...`)

  await Promise.all(
    collections.map((collection) => payload.db.deleteMany({ collection, req, where: {} })),
  )

  await Promise.all(
    collections
      .filter((collection) => Boolean(payload.collections[collection]?.config.versions))
      .map((collection) => payload.db.deleteVersions({ collection, req, where: {} })),
  )

  // users_tenants.tenant_id is NOT NULL with ON DELETE SET NULL, so clear
  // memberships before wiping tenants or Postgres rejects the delete.
  payload.logger.info(`— Clearing user tenant memberships...`)

  const users = await payload.find({
    collection: 'users',
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    req,
  })

  await Promise.all(
    users.docs.map((user) =>
      payload.update({
        collection: 'users',
        id: user.id,
        data: { tenants: [] },
        depth: 0,
        overrideAccess: true,
        req,
      }),
    ),
  )

  await payload.db.deleteMany({ collection: 'tenants', req, where: {} })

  payload.logger.info(`— Seeding tenant...`)

  const tenant = await payload.create({
    collection: 'tenants',
    data: {
      name: 'Demo Tenant',
      slug: 'demo',
      domain: 'demo.localhost',
      allowPublicRead: true,
      enabledCollections: ['events'],
      enabledLocales: ['fr', 'de'],
      defaultLocale: 'fr',
      showLanguageSwitcher: true,
    },
  })

  payload.logger.info(`— Seeding demo author and user...`)

  await payload.delete({
    collection: 'users',
    depth: 0,
    where: {
      email: {
        equals: 'demo-author@example.com',
      },
    },
  })

  payload.logger.info(`— Seeding media...`)

  const [image1Buffer, image2Buffer, image3Buffer, hero1Buffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-post1.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-post2.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-post3.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const [demoAuthor, image1Doc, image2Doc, image3Doc, imageHomeDoc] = await Promise.all([
    payload.create({
      collection: 'users',
      data: {
        name: 'Demo Author',
        email: 'demo-author@example.com',
        password: 'password',
        roles: ['super-admin'],
        tenants: [
          {
            tenant: tenant.id,
            roles: ['tenant-admin'],
          },
        ],
      },
    }),
    payload.create({
      collection: 'media',
      data: {
        ...image1,
        tenant: tenant.id,
      },
      file: image1Buffer,
    }),
    payload.create({
      collection: 'media',
      data: {
        ...image2,
        tenant: tenant.id,
      },
      file: image2Buffer,
    }),
    payload.create({
      collection: 'media',
      data: {
        ...image2,
        tenant: tenant.id,
      },
      file: image3Buffer,
    }),
    payload.create({
      collection: 'media',
      data: {
        ...imageHero1,
        tenant: tenant.id,
      },
      file: hero1Buffer,
    }),
    categories.map((category) =>
      payload.create({
        collection: 'categories',
        data: {
          title: category,
          slug: category,
          tenant: tenant.id,
        },
      }),
    ),
  ])

  payload.logger.info(`— Seeding posts...`)

  // Do not create posts with `Promise.all` because we want the posts to be created in order
  // This way we can sort them by `createdAt` or `publishedAt` and they will be in the expected order
  const post1Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: {
      ...post1({ heroImage: image1Doc, blockImage: image2Doc, author: demoAuthor }),
      tenant: tenant.id,
    },
  })

  const post2Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: {
      ...post2({ heroImage: image2Doc, blockImage: image3Doc, author: demoAuthor }),
      tenant: tenant.id,
    },
  })

  const post3Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: {
      ...post3({ heroImage: image3Doc, blockImage: image1Doc, author: demoAuthor }),
      tenant: tenant.id,
    },
  })

  // update each post with related posts
  await payload.update({
    id: post1Doc.id,
    collection: 'posts',
    context: {
      disableRevalidate: true,
    },
    data: {
      relatedPosts: [post2Doc.id, post3Doc.id],
    },
  })
  await payload.update({
    id: post2Doc.id,
    collection: 'posts',
    context: {
      disableRevalidate: true,
    },
    data: {
      relatedPosts: [post1Doc.id, post3Doc.id],
    },
  })
  await payload.update({
    id: post3Doc.id,
    collection: 'posts',
    context: {
      disableRevalidate: true,
    },
    data: {
      relatedPosts: [post1Doc.id, post2Doc.id],
    },
  })

  payload.logger.info(`— Seeding events...`)

  await payload.create({
    collection: 'events',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: {
      ...event1({ heroImage: image1Doc }),
      tenant: tenant.id,
    },
  })

  await payload.create({
    collection: 'events',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: {
      ...event2({ heroImage: image2Doc }),
      tenant: tenant.id,
    },
  })

  payload.logger.info(`— Seeding contact form...`)

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: {
      ...contactFormData,
      tenant: tenant.id,
    },
  })

  payload.logger.info(`— Seeding pages...`)

  const [_, contactPage] = await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      context: {
        disableRevalidate: true,
      },
      data: {
        ...home({ heroImage: imageHomeDoc, metaImage: image2Doc }),
        tenant: tenant.id,
      },
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      context: {
        disableRevalidate: true,
      },
      data: {
        ...contactPageData({ contactForm: contactForm }),
        tenant: tenant.id,
      },
    }),
  ])

  payload.logger.info(`— Seeding tenant globals...`)

  await Promise.all([
    payload.create({
      collection: 'header',
      context: {
        disableRevalidate: true,
      },
      data: {
        tenant: tenant.id,
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Posts',
              url: '/posts',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Events',
              url: '/events',
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Contact',
              reference: {
                relationTo: 'pages',
                value: contactPage.id,
              },
            },
          },
        ],
      },
    }),
    payload.create({
      collection: 'footer',
      context: {
        disableRevalidate: true,
      },
      data: {
        tenant: tenant.id,
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Admin',
              url: '/admin',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Source Code',
              newTab: true,
              url: 'https://github.com/payloadcms/payload/tree/3.x/templates/website',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Payload',
              newTab: true,
              url: 'https://payloadcms.com/',
            },
          },
        ],
      },
    }),
    payload.create({
      collection: 'site-settings',
      context: {
        disableRevalidate: true,
      },
      data: {
        tenant: tenant.id,
        businessName: 'Payload',
        tagline: 'A modern website for your business',
        logo: imageHomeDoc.id,
        contact: {
          email: 'hello@example.com',
          phone: '+1 (555) 000-0000',
          address: '123 Main Street\nCity, ST 00000',
          website: 'https://payloadcms.com',
        },
        design: {
          brandColor: '#172033',
          accentColor: '#c2410c',
          secondaryColor: '#28b8dc',
          headingFont: 'Syne',
          bodyFont: 'Source Sans 3',
        },
        localBusiness: {
          schemaType: 'LocalBusiness',
          streetAddress: '123 Main Street',
          addressLocality: 'City',
          addressRegion: 'ST',
          postalCode: '00000',
          addressCountry: 'US',
          latitude: 37.7749,
          longitude: -122.4194,
          priceRange: '$$',
          openingHours: [
            {
              days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '09:00',
              closes: '17:00',
            },
          ],
          sameAs: [{ url: 'https://payloadcms.com' }],
        },
      },
    }),
  ])

  // Second tenant: identical block layout, contrasting design tokens (M6 theming check).
  payload.logger.info(`— Seeding contrast tenant (acme)...`)

  const tenantAcme = await payload.create({
    collection: 'tenants',
    data: {
      name: 'Acme Tenant',
      slug: 'acme',
      domain: 'acme.localhost',
      allowPublicRead: true,
      enabledCollections: ['events'],
      enabledLocales: ['fr', 'de'],
      defaultLocale: 'fr',
      showLanguageSwitcher: true,
    },
  })

  await payload.update({
    collection: 'users',
    id: demoAuthor.id,
    data: {
      tenants: [
        {
          tenant: tenant.id,
          roles: ['tenant-admin'],
        },
        {
          tenant: tenantAcme.id,
          roles: ['tenant-admin'],
        },
      ],
    },
  })

  const [acmeHeroDoc, acmeMetaDoc] = await Promise.all([
    payload.create({
      collection: 'media',
      data: {
        ...imageHero1,
        tenant: tenantAcme.id,
      },
      file: hero1Buffer,
    }),
    payload.create({
      collection: 'media',
      data: {
        ...image2,
        tenant: tenantAcme.id,
      },
      file: image2Buffer,
    }),
  ])

  const acmeContactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: {
      ...contactFormData,
      tenant: tenantAcme.id,
    },
  })

  const [, acmeContactPage] = await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      context: {
        disableRevalidate: true,
      },
      data: {
        ...home({ heroImage: acmeHeroDoc, metaImage: acmeMetaDoc }),
        tenant: tenantAcme.id,
      },
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      context: {
        disableRevalidate: true,
      },
      data: {
        ...contactPageData({ contactForm: acmeContactForm }),
        tenant: tenantAcme.id,
      },
    }),
  ])

  await Promise.all([
    payload.create({
      collection: 'header',
      context: {
        disableRevalidate: true,
      },
      data: {
        tenant: tenantAcme.id,
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Posts',
              url: '/posts',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Events',
              url: '/events',
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Contact',
              reference: {
                relationTo: 'pages',
                value: acmeContactPage.id,
              },
            },
          },
        ],
      },
    }),
    payload.create({
      collection: 'footer',
      context: {
        disableRevalidate: true,
      },
      data: {
        tenant: tenantAcme.id,
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Admin',
              url: '/admin',
            },
          },
        ],
      },
    }),
    payload.create({
      collection: 'site-settings',
      context: {
        disableRevalidate: true,
      },
      data: {
        tenant: tenantAcme.id,
        businessName: 'Acme Studio',
        tagline: 'Contrasting brand tokens, identical blocks',
        logo: acmeHeroDoc.id,
        contact: {
          email: 'hello@acme.example',
          phone: '+1 (555) 111-2222',
          address: '1 Acme Way\nMetro, CA 94105',
          website: 'https://acme.example',
        },
        design: {
          brandColor: '#0f3d2e',
          accentColor: '#d97706',
          secondaryColor: '#7c3aed',
          headingFont: 'Fraunces',
          bodyFont: 'DM Sans',
        },
      },
    }),
  ])

  payload.logger.info('Seeded database successfully!')
}

async function fetchFileByURL(url: string): Promise<File> {
  const res = await fetch(url, {
    credentials: 'include',
    method: 'GET',
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch file from ${url}, status: ${res.status}`)
  }

  const data = await res.arrayBuffer()

  return {
    name: url.split('/').pop() || `file-${Date.now()}`,
    data: Buffer.from(data),
    mimetype: `image/${url.split('.').pop()}`,
    size: data.byteLength,
  }
}
