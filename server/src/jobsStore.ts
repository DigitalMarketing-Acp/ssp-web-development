import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { state } from './config.js'
import { JOB_TYPES, Job } from './models.js'

// Jobs live in MongoDB when it is configured, otherwise in a local JSON file
// (server/data/jobs.json), so the admin panel works without a database.

export interface JobRecord {
  _id: string
  title: string
  type: (typeof JOB_TYPES)[number]
  location: string
  remote: boolean
  summary: string
  openings: number
  applyUrl: string
  active: boolean
  datePosted: string // ISO
}
export type JobInput = Omit<JobRecord, '_id' | 'datePosted'> & { datePosted?: Date }

// DATA_DIR lets hosts point this at persistent storage (e.g. /home/data on Azure App Service).
const FILE = resolve(process.env.DATA_DIR || resolve(process.cwd(), 'data'), 'jobs.json')
let queue: Promise<unknown> = Promise.resolve()
/** Serialise file writes so concurrent admin edits cannot clobber each other. */
const exclusive = <T>(fn: () => Promise<T>): Promise<T> => {
  const run = queue.then(fn, fn)
  queue = run.catch(() => undefined)
  return run
}

async function readFileJobs(): Promise<JobRecord[]> {
  try {
    return JSON.parse(await readFile(FILE, 'utf8')) as JobRecord[]
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err
    // First run: start from the jobs already defined in the website's data file, if reachable.
    let initial: JobRecord[] = []
    try {
      const { jobs } = await import('../../src/data/careers.js')
      initial = jobs
        .filter((j) => !j.title.includes('SAMPLE'))
        .map((j) => ({
          _id: randomUUID(),
          title: j.title,
          type: j.type,
          location: j.location,
          remote: j.remote,
          summary: j.summary,
          openings: j.openings ?? 1,
          applyUrl: '',
          active: true,
          datePosted: new Date(j.datePosted).toISOString(),
        }))
    } catch {
      /* deployed without the frontend sources: start empty */
    }
    await writeFileJobs(initial)
    return initial
  }
}

async function writeFileJobs(jobs: JobRecord[]) {
  await mkdir(dirname(FILE), { recursive: true })
  const tmp = `${FILE}.tmp`
  await writeFile(tmp, JSON.stringify(jobs, null, 2))
  await rename(tmp, FILE)
}

const toRecord = (j: any): JobRecord => ({
  _id: String(j._id),
  title: j.title,
  type: j.type,
  location: j.location,
  remote: j.remote,
  summary: j.summary,
  openings: j.openings ?? 1,
  applyUrl: j.applyUrl ?? '',
  active: j.active,
  datePosted: new Date(j.datePosted).toISOString(),
})

const newestFirst = (a: JobRecord, b: JobRecord) => b.datePosted.localeCompare(a.datePosted)

export async function listJobs(activeOnly = false): Promise<JobRecord[]> {
  if (state.dbReady) {
    const docs = await Job.find(activeOnly ? { active: true } : {}).sort({ datePosted: -1 }).lean()
    return docs.map(toRecord)
  }
  const all = await exclusive(readFileJobs)
  return all.filter((j) => !activeOnly || j.active).sort(newestFirst)
}

export async function getJob(id: string): Promise<JobRecord | null> {
  if (state.dbReady) {
    if (!/^[a-f\d]{24}$/i.test(id)) return null
    const doc = await Job.findById(id).lean()
    return doc ? toRecord(doc) : null
  }
  return (await exclusive(readFileJobs)).find((j) => j._id === id) ?? null
}

export async function createJob(input: JobInput): Promise<JobRecord> {
  if (state.dbReady) return toRecord((await Job.create(input)).toObject())
  return exclusive(async () => {
    const jobs = await readFileJobs()
    const rec: JobRecord = {
      ...input,
      _id: randomUUID(),
      datePosted: (input.datePosted ?? new Date()).toISOString(),
    }
    await writeFileJobs([rec, ...jobs])
    return rec
  })
}

export async function updateJob(id: string, input: JobInput): Promise<JobRecord | null> {
  if (state.dbReady) {
    if (!/^[a-f\d]{24}$/i.test(id)) return null
    const doc = await Job.findByIdAndUpdate(id, input, { new: true }).lean()
    return doc ? toRecord(doc) : null
  }
  return exclusive(async () => {
    const jobs = await readFileJobs()
    const i = jobs.findIndex((j) => j._id === id)
    if (i < 0) return null
    jobs[i] = {
      ...jobs[i],
      ...input,
      datePosted: (input.datePosted ?? new Date(jobs[i].datePosted)).toISOString(),
    }
    await writeFileJobs(jobs)
    return jobs[i]
  })
}

export async function deleteJob(id: string): Promise<boolean> {
  if (state.dbReady) {
    if (!/^[a-f\d]{24}$/i.test(id)) return false
    return Boolean(await Job.findByIdAndDelete(id))
  }
  return exclusive(async () => {
    const jobs = await readFileJobs()
    const rest = jobs.filter((j) => j._id !== id)
    if (rest.length === jobs.length) return false
    await writeFileJobs(rest)
    return true
  })
}
