import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Team } from './collections/Team'
import { Tenants } from './collections/Tenants'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { SiteSettings } from './SiteSettings/config'
import { plugins } from './plugins'
import { r2Storage } from './plugins/r2Storage'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const postgresConnectionString =
  process.env.STORAGE_POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL ||
  ''

if (process.env.VERCEL && !process.env.PAYLOAD_SECRET) {
  throw new Error(
    'PAYLOAD_SECRET is missing at build time. Add it in Vercel → Settings → Environment Variables for Production and Preview.',
  )
}

if (process.env.VERCEL && !postgresConnectionString) {
  throw new Error(
    'No Postgres URL at build time. Attach a Vercel Postgres/Neon database or set POSTGRES_URL (or DATABASE_URL) for Production and Preview.',
  )
}

export default buildConfig({
  admin: {
    components: {
      Nav: '@/components/admin/Nav/AgencyNav#AgencyNav',
      views: {
        dashboard: {
          Component: '@/components/admin/AgencyDashboard#AgencyDashboard',
        },
      },
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      // beforeLogin: ['@/components/BeforeLogin'],
      // Replaced by AgencyDashboard view above.
      // beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  localization: {
    locales: [
      { code: 'fr', label: 'Français' },
      { code: 'de', label: 'Deutsch' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'fr',
    fallback: true,
  },
  db: postgresAdapter({
    pool: {
      connectionString: postgresConnectionString,
    },
  }),
  collections: [
    Pages,
    Posts,
    Events,
    Team,
    Media,
    Categories,
    Users,
    Tenants,
    SiteSettings,
    Header,
    Footer,
  ],
  //cors: [getServerSideURL()].filter(Boolean),
  cors: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://demo.localhost:3001',
  ],
  plugins: [...plugins, r2Storage()],
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  upload: {
    limits: {
      fileSize: 1024 * 1024 * 5, // 5MB
    },
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
