import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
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
import { HomePage } from './globals/HomePage'
import { ResourcesPage } from './globals/ResourcesPage'
import { AiPolSciencePage } from './globals/AiPolSciencePage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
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
    UsageCounter,
    SupportTickets,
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
    },
  }),
  sharp,
  plugins: [],
})
