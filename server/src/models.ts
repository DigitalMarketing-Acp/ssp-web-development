import { Schema, model } from 'mongoose'

export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'] as const
export const APP_STATUSES = ['new', 'reviewing', 'shortlisted', 'rejected', 'hired'] as const

const jobSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    type: { type: String, enum: JOB_TYPES, required: true },
    location: { type: String, required: true, trim: true, maxlength: 150 },
    remote: { type: Boolean, default: false },
    summary: { type: String, required: true, maxlength: 5000 },
    openings: { type: Number, min: 1, max: 999, default: 1 },
    applyUrl: { type: String, default: '' },
    active: { type: Boolean, default: true },
    datePosted: { type: Date, default: Date.now },
  },
  { timestamps: true },
)
export const Job = model('Job', jobSchema)

const applicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    jobTitle: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, default: '', maxlength: 40 },
    coverNote: { type: String, default: '', maxlength: 3000 },
    resumeFile: { type: String, required: true }, // stored filename
    resumeName: { type: String, required: true }, // original filename
    coverLetterFile: { type: String, default: '' },
    coverLetterName: { type: String, default: '' },
    status: { type: String, enum: APP_STATUSES, default: 'new' },
  },
  { timestamps: true },
)
export const Application = model('Application', applicationSchema)

const contactSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, default: '', maxlength: 40 },
    company: { type: String, default: '', maxlength: 150 },
    service: { type: String, required: true, maxlength: 150 },
    message: { type: String, required: true, maxlength: 5000 },
    handled: { type: Boolean, default: false },
  },
  { timestamps: true },
)
export const ContactMessage = model('ContactMessage', contactSchema)
