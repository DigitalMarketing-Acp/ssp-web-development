import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import type { Types } from 'mongoose'
import { z } from 'zod'
import { config, state } from '../config.js'
import { createCaptcha, verifyCaptcha } from '../captcha.js'
import { mailEnabled, notify, type Attachment } from '../mailer.js'
import { getJob, listJobs } from '../jobsStore.js'
import { Application, ContactMessage } from '../models.js'

export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || resolve(process.cwd(), 'uploads'))
mkdirSync(UPLOAD_DIR, { recursive: true })

const ALLOWED = new Map([
  ['.pdf', 'application/pdf'],
  ['.doc', 'application/msword'],
  ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
])

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, randomUUID() + extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase()
    cb(null, ALLOWED.get(ext) === file.mimetype)
  },
})

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
})

export const publicRouter = Router()

publicRouter.get('/health', (_req, res) => {
  res.json({ ok: true, database: state.dbReady, email: mailEnabled })
})

publicRouter.get('/captcha', rateLimit({ windowMs: 60 * 1000, limit: 30 }), (_req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.json(createCaptcha())
})

publicRouter.get('/jobs', async (_req, res) => {
  const jobs = await listJobs(true)
  res.json(
    jobs.map((j) => ({
      id: j._id,
      title: j.title,
      type: j.type,
      location: j.location,
      remote: j.remote,
      datePosted: j.datePosted.slice(0, 10),
      summary: j.summary,
      openings: j.openings,
      applyUrl: j.applyUrl,
    })),
  )
})

const applySchema = z.object({
  jobId: z.string().trim().max(60).optional().default(''),
  jobTitle: z.string().trim().max(150).optional().default(''),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(5).max(40),
  captcha: z.string().trim().min(1).max(10),
  captchaToken: z.string().max(2000),
})

type UploadedFiles = Record<string, Express.Multer.File[] | undefined>

publicRouter.post(
  '/applications',
  formLimiter,
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'coverLetter', maxCount: 1 },
  ]),
  async (req, res) => {
    const files = (req.files ?? {}) as UploadedFiles
    const resume = files.resume?.[0]
    const cover = files.coverLetter?.[0]
    const cleanup = () =>
      Promise.all([resume, cover].filter(Boolean).map((f) => rm(f!.path, { force: true })))
    const fail = async (status: number, error: string) => {
      await cleanup()
      res.status(status).json({ error })
    }

    const parsed = applySchema.safeParse(req.body)
    if (!parsed.success) return fail(400, 'Please fill in all required fields correctly.')
    if (!resume) {
      return fail(400, 'Please attach your resume (PDF, DOC or DOCX, max 5 MB).')
    }
    if (!verifyCaptcha(parsed.data.captcha, parsed.data.captchaToken)) {
      return fail(400, 'The captcha text was incorrect. Please try again.')
    }
    if (!state.dbReady && !mailEnabled) {
      return fail(503, 'Applications are temporarily unavailable. Please email us instead.')
    }

    const d = parsed.data
    let jobTitle = d.jobTitle
    let jobRef: Types.ObjectId | undefined
    const job = d.jobId ? await getJob(d.jobId) : null
    if (job) {
      if (!job.active) return fail(404, 'This role is no longer open.')
      jobTitle = job.title // trust the stored title over the client-supplied one
      if (state.dbReady) jobRef = job._id as unknown as Types.ObjectId
    }
    if (!jobTitle) return fail(400, 'Missing job title.')

    const name = `${d.firstName} ${d.lastName}`
    const attachments: Attachment[] = [
      { filename: resume.originalname.slice(0, 200), path: resume.path },
    ]
    if (cover) {
      attachments.push({ filename: cover.originalname.slice(0, 200), path: cover.path })
    }
    const text = `New application for: ${jobTitle}

Name: ${name}
Email: ${d.email}
Phone: ${d.phone}

Resume${cover ? ' and cover letter are' : ' is'} attached.`

    // Success is only reported once the mail server has accepted the message.
    if (mailEnabled) {
      const sent = await notify(
        `New job application | ${jobTitle} | ${name}`,
        text,
        d.email,
        attachments,
        config.hr,
      )
      if (!sent) return fail(502, 'We could not submit your application. Please try again.')
    }

    if (state.dbReady) {
      // Keep the record and the files for the admin panel.
      await Application.create({
        job: jobRef,
        jobTitle,
        name,
        email: d.email,
        phone: d.phone,
        resumeFile: resume.filename,
        resumeName: resume.originalname.slice(0, 200),
        coverLetterFile: cover?.filename ?? '',
        coverLetterName: cover?.originalname.slice(0, 200) ?? '',
      })
    } else {
      await cleanup() // email-only mode: nothing is stored on the server
    }
    res.status(201).json({ ok: true })
  },
)

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(''),
  company: z.string().trim().max(150).optional().default(''),
  service: z.string().trim().min(1).max(150),
  message: z.string().trim().min(1).max(5000),
})

publicRouter.post('/contact', formLimiter, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Please check the form fields.' })
    return
  }
  const m = parsed.data
  const text = `From: ${m.name} <${m.email}>\nPhone: ${m.phone || '-'}\nCompany: ${m.company || '-'}\nService: ${m.service}\n\n${m.message}`
  if (state.dbReady) {
    await ContactMessage.create(m)
    void notify(`Website enquiry: ${m.service}`, text, m.email)
  } else if (!(await notify(`Website enquiry: ${m.service}`, text, m.email))) {
    res.status(503).json({ error: 'Message could not be sent. Please email us directly.' })
    return
  }
  res.status(201).json({ ok: true })
})

// Used by the admin router to resolve stored files safely.
export const uploadPath = (file: string) => join(UPLOAD_DIR, file)
