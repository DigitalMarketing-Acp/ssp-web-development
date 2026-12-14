import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { join } from 'node:path'
import { z } from 'zod'
import { requireAdmin, safeEqual, signAdminToken } from '../auth.js'
import { config, state } from '../config.js'
import { createJob, deleteJob, listJobs, updateJob } from '../jobsStore.js'
import { APP_STATUSES, Application, ContactMessage, JOB_TYPES } from '../models.js'
import { UPLOAD_DIR } from './public.js'

export const adminRouter = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
})

adminRouter.post('/login', loginLimiter, (req, res) => {
  const { email, password } = req.body ?? {}
  const ok =
    typeof email === 'string' &&
    typeof password === 'string' &&
    safeEqual(email.toLowerCase(), config.adminEmail) &&
    safeEqual(password, config.adminPassword)
  if (!ok) {
    res.status(401).json({ error: 'Invalid email or password.' })
    return
  }
  res.json({ token: signAdminToken() })
})

adminRouter.use(requireAdmin)
// Jobs work with or without MongoDB; applications/contacts are only stored when it is configured.
adminRouter.use((req, res, next) => {
  if (state.dbReady || req.path.startsWith('/jobs')) return next()
  res.status(503).json({
    error:
      'Applications and messages are emailed, not stored, because no database (MONGODB_URI) is configured.',
  })
})

const jobSchema = z.object({
  title: z.string().trim().min(1).max(150),
  type: z.enum(JOB_TYPES),
  location: z.string().trim().min(1).max(150),
  remote: z.boolean().default(false),
  summary: z.string().trim().min(1).max(5000),
  openings: z.coerce.number().int().min(1).max(999).default(1),
  applyUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || /^(https?:|mailto:)/i.test(v))
    .default(''),
  active: z.boolean().default(true),
  datePosted: z.coerce.date().optional(),
})

const isId = (s: string) => /^[a-f\d]{24}$/i.test(s)

adminRouter.get('/jobs', async (_req, res) => {
  res.json(await listJobs())
})

adminRouter.post('/jobs', async (req, res) => {
  const p = jobSchema.safeParse(req.body)
  if (!p.success) {
    res.status(400).json({ error: 'Invalid job data.' })
    return
  }
  res.status(201).json(await createJob(p.data))
})

adminRouter.put('/jobs/:id', async (req, res) => {
  const p = jobSchema.safeParse(req.body)
  if (!p.success) {
    res.status(400).json({ error: 'Invalid job data.' })
    return
  }
  const job = await updateJob(req.params.id, p.data)
  if (job) res.json(job)
  else res.status(404).json({ error: 'Not found' })
})

adminRouter.delete('/jobs/:id', async (req, res) => {
  if (await deleteJob(req.params.id)) res.json({ ok: true })
  else res.status(404).json({ error: 'Not found' })
})

adminRouter.get('/applications', async (_req, res) => {
  res.json(await Application.find().sort({ createdAt: -1 }).lean())
})

adminRouter.patch('/applications/:id', async (req, res) => {
  const p = z.object({ status: z.enum(APP_STATUSES) }).safeParse(req.body)
  if (!p.success || !isId(req.params.id)) {
    res.status(400).json({ error: 'Invalid request.' })
    return
  }
  const doc = await Application.findByIdAndUpdate(req.params.id, p.data, { new: true })
  if (doc) res.json(doc)
  else res.status(404).json({ error: 'Not found' })
})

// Resume download (authenticated; the filename comes from the DB, never from the URL).
adminRouter.get('/applications/:id/resume', async (req, res) => {
  const doc = isId(req.params.id) ? await Application.findById(req.params.id).lean() : null
  const cover = req.query.file === 'cover'
  const file = cover ? doc?.coverLetterFile : doc?.resumeFile
  if (!doc || !file) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.download(join(UPLOAD_DIR, file), (cover ? doc.coverLetterName : doc.resumeName) || file)
})

adminRouter.get('/contacts', async (_req, res) => {
  res.json(await ContactMessage.find().sort({ createdAt: -1 }).lean())
})

adminRouter.patch('/contacts/:id', async (req, res) => {
  const p = z.object({ handled: z.boolean() }).safeParse(req.body)
  if (!p.success || !isId(req.params.id)) {
    res.status(400).json({ error: 'Invalid request.' })
    return
  }
  const doc = await ContactMessage.findByIdAndUpdate(req.params.id, p.data, { new: true })
  if (doc) res.json(doc)
  else res.status(404).json({ error: 'Not found' })
})
