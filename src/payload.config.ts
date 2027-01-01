import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { AnswerTopics } from './collections/AnswerTopics'
import { AnswerQuestions } from './collections/AnswerQuestions'
import { DailySchedule } from './collections/DailySchedule'
import { Packs } from './collections/Packs'
import { UserPacks } from './collections/UserPacks'
import { Orders } from './collections/Orders'
import { AnswerSubmissions } from './collections/AnswerSubmissions'
import { UsageCounter } from './collections/UsageCounter'
import { SupportTickets } from './collections/SupportTickets'
import { CurrentAffairs } from './collections/CurrentAffairs'
import { PracticeProgress } from './collections/PracticeProgress'
import { HomePage } from './globals/HomePage'
import { ResourcesPage } from './globals/ResourcesPage'
import { AiPolSciencePage } from './globals/AiPolSciencePage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: "— THE POLSCIENCE",
      icons: [
        {
          rel: "icon",
          type: "image/png",
          url: "/images/shashank-avatar.png",
        },
      ],
    },
    components: {
      graphics: {
        Logo: "@/components/admin/AdminLogo#AdminLogo",
        Icon: "@/components/admin/AdminIcon#AdminIcon",
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    AnswerTopics,
    AnswerQuestions,
    DailySchedule,
    Packs,
    UserPacks,
    Orders,
    AnswerSubmissions,
    PracticeProgress,
    UsageCounter,
    SupportTickets,
    CurrentAffairs,
  ],
  globals: [HomePage, ResourcesPage, AiPolSciencePage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
    },
  }),
  sharp,
  plugins:
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.AWS_ENDPOINT_URL_S3
      ? [
          s3Storage({
            collections: {
              media: {
                prefix: 'media',
              },
            },
            bucket: process.env.NEON_BUCKET || 'uploads',
            config: {
              endpoint: process.env.AWS_ENDPOINT_URL_S3,
              region: process.env.AWS_REGION || 'aws-ap-southeast-1',
              forcePathStyle: true,
              credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
              },
            },
          }),
        ]
      : [],
})
