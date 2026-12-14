import mongoose from 'mongoose'
import { config } from './config.js'
import { Job } from './models.js'

if (!config.mongoUri) throw new Error('MONGODB_URI is required to seed')
await mongoose.connect(config.mongoUri)
if ((await Job.countDocuments()) === 0) {
  const { jobs } = await import('../../src/data/careers.js')
  await Job.create(
    jobs
      .filter((j) => !j.title.includes('SAMPLE'))
      .map(({ id: _id, applyUrl: _a, datePosted, ...j }) => ({ ...j, datePosted: new Date(datePosted) })),
  )
  console.log('Seeded jobs from src/data/careers.ts (edit or delete them in /admin).')
} else {
  console.log('Jobs already exist; nothing seeded.')
}
await mongoose.disconnect()
