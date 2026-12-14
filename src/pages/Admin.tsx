import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api, API_URL } from '../lib/api'

type JobType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship'
interface AdminJob {
  _id: string
  title: string
  type: JobType
  location: string
  remote: boolean
  summary: string
  openings: number
  applyUrl: string
  active: boolean
  datePosted: string
}
interface AdminApp {
  _id: string
  jobTitle: string
  name: string
  email: string
  phone: string
  coverNote: string
  resumeName: string
  coverLetterName?: string
  status: string
  createdAt: string
}
interface AdminContact {
  _id: string
  name: string
  email: string
  phone: string
  company: string
  service: string
  message: string
  handled: boolean
  createdAt: string
}

const STATUSES = ['new', 'reviewing', 'shortlisted', 'rejected', 'hired']
const TYPES: JobType[] = ['Full-time', 'Part-time', 'Contract', 'Internship']
const input =
  'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
const btn =
  'rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'
const btn2 =
  'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

const emptyJob = {
  title: '',
  type: 'Full-time' as JobType,
  location: '',
  remote: false,
  summary: '',
  openings: 1,
  applyUrl: '',
  active: true,
}

const fmt = (d: string) => new Date(d).toLocaleDateString()

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('ssp-admin-token') ?? '')
  const [tab, setTab] = useState<'jobs' | 'applications' | 'contacts'>('jobs')

  const logout = useCallback(() => {
    sessionStorage.removeItem('ssp-admin-token')
    setToken('')
  }, [])

  useEffect(() => {
    // Admin pages must never be indexed.
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    document.title = 'Admin | SSP'
    return () => meta.remove()
  }, [])

  if (!API_URL) {
    return (
      <p className="container-page py-20 text-ink-muted">
        Backend not configured. Set <code>VITE_API_URL</code> and rebuild.
      </p>
    )
  }
  if (!token) {
    return (
      <Login
        onLogin={(t) => {
          sessionStorage.setItem('ssp-admin-token', t)
          setToken(t)
        }}
      />
    )
  }

  return (
    <div className="container-page py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Admin</h1>
        <button type="button" onClick={logout} className={btn2}>
          Log out
        </button>
      </div>
      <div role="tablist" className="mb-6 flex gap-2 border-b border-slate-200">
        {(['jobs', 'applications', 'contacts'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-ink-muted'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'jobs' && <JobsTab token={token} onAuthError={logout} />}
      {tab === 'applications' && <ApplicationsTab token={token} onAuthError={logout} />}
      {tab === 'contacts' && <ContactsTab token={token} onAuthError={logout} />}
    </div>
  )
}

function Login({ onLogin }: { onLogin: (t: string) => void }) {
  const [error, setError] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try {
      const r = await api<{ token: string }>('/admin/login', {
        body: { email: f.get('email'), password: f.get('password') },
      })
      onLogin(r.token)
    } catch (err) {
      setError((err as Error).message)
    }
  }
  return (
    <form onSubmit={submit} className="mx-auto my-20 grid w-full max-w-sm gap-4 px-5">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <label className="text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="username" className={`${input} mt-1`} />
      </label>
      <label className="text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={`${input} mt-1`}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}
      <button type="submit" className={btn}>
        Log in
      </button>
    </form>
  )
}

interface TabProps {
  token: string
  onAuthError: () => void
}

/** Loads a list; logs out on 401. */
function useList<T>(path: string, { token, onAuthError }: TabProps) {
  const [items, setItems] = useState<T[]>([])
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      setItems(await api<T[]>(path, { token }))
      setError('')
    } catch (e) {
      if ((e as { status?: number }).status === 401) onAuthError()
      else setError((e as Error).message)
    }
  }, [path, token, onAuthError])
  useEffect(() => {
    void load()
  }, [load])
  return { items, error, load }
}

function JobsTab(props: TabProps) {
  const { items, error, load } = useList<AdminJob>('/admin/jobs', props)
  const [editing, setEditing] = useState<(typeof emptyJob & { _id?: string }) | null>(null)
  const [formError, setFormError] = useState('')

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const { _id, ...body } = editing
    try {
      await api(_id ? `/admin/jobs/${_id}` : '/admin/jobs', {
        method: _id ? 'PUT' : 'POST',
        body,
        token: props.token,
      })
      setEditing(null)
      setFormError('')
      void load()
    } catch (err) {
      setFormError((err as Error).message)
    }
  }

  // Quick openings change from the list (no form needed).
  const setOpenings = async (j: AdminJob, openings: number) => {
    if (openings < 1 || openings > 999) return
    const { _id, datePosted: _d, ...rest } = j as AdminJob & Record<string, unknown>
    try {
      await api(`/admin/jobs/${_id}`, {
        method: 'PUT',
        body: { ...rest, openings },
        token: props.token,
      })
      void load()
    } catch (err) {
      window.alert((err as Error).message)
    }
  }

  const remove = async (j: AdminJob) => {
    if (!window.confirm(`Delete "${j.title}"? This cannot be undone.`)) return
    await api(`/admin/jobs/${j._id}`, { method: 'DELETE', token: props.token })
    void load()
  }

  return (
    <div>
      <button type="button" className={btn} onClick={() => setEditing({ ...emptyJob })}>
        Add job
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      {editing && (
        <form onSubmit={save} className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-surface-soft p-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Title
            <input required className={`${input} mt-1`} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </label>
          <label className="text-sm font-medium">
            Type
            <select className={`${input} mt-1`} value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as JobType })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium">
            Location
            <input required className={`${input} mt-1`} value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
          </label>
          <label className="text-sm font-medium">
            External apply link (optional)
            <input className={`${input} mt-1`} placeholder="https:// or mailto:" value={editing.applyUrl} onChange={(e) => setEditing({ ...editing, applyUrl: e.target.value })} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Description
            <textarea required rows={5} className={`${input} mt-1 h-auto py-2`} value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          </label>
          <label className="text-sm font-medium">
            Number of openings
            <input type="number" min={1} max={999} required className={`${input} mt-1`} value={editing.openings} onChange={(e) => setEditing({ ...editing, openings: Number(e.target.value) })} />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={editing.remote} onChange={(e) => setEditing({ ...editing, remote: e.target.checked })} /> Remote
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Published
          </label>
          {formError && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{formError}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className={btn}>Save</button>
            <button type="button" className={btn2} onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <ul className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
        {items.length === 0 && <li className="p-5 text-sm text-ink-muted">No jobs yet.</li>}
        {items.map((j) => (
          <li key={j._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">
                {j.title}{' '}
                {!j.active && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs">Draft</span>}
              </p>
              <p className="text-sm text-ink-muted">{j.type} · {j.location}{j.remote ? ' · Remote' : ''} · {fmt(j.datePosted)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div role="group" aria-label={`Openings for ${j.title}`} className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white">
                <button type="button" aria-label="Decrease openings" className="px-3 py-1.5 text-lg font-bold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" onClick={() => void setOpenings(j, j.openings - 1)}>−</button>
                <span className="min-w-[5.5rem] text-center text-sm font-semibold" aria-live="polite">{j.openings} {j.openings === 1 ? 'opening' : 'openings'}</span>
                <button type="button" aria-label="Increase openings" className="px-3 py-1.5 text-lg font-bold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" onClick={() => void setOpenings(j, j.openings + 1)}>+</button>
              </div>
              <button type="button" className={btn2} onClick={() => setEditing({ ...j })}>Edit</button>
              <button type="button" className={btn2} onClick={() => void remove(j)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ApplicationsTab(props: TabProps) {
  const { items, error, load } = useList<AdminApp>('/admin/applications', props)

  const setStatus = async (id: string, status: string) => {
    await api(`/admin/applications/${id}`, { method: 'PATCH', body: { status }, token: props.token })
    void load()
  }

  // Resume downloads need the auth header, so fetch as a blob rather than a plain link.
  const download = async (a: AdminApp, cover = false) => {
    const res = await fetch(`${API_URL}/admin/applications/${a._id}/resume${cover ? '?file=cover' : ''}`, {
      headers: { Authorization: `Bearer ${props.token}` },
    })
    if (!res.ok) return window.alert('Could not download the resume.')
    const url = URL.createObjectURL(await res.blob())
    const link = document.createElement('a')
    link.href = url
    link.download = (cover ? a.coverLetterName : a.resumeName) || 'download'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
        {items.length === 0 && <li className="p-5 text-sm text-ink-muted">No applications yet.</li>}
        {items.map((a) => (
          <li key={a._id} className="grid gap-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">{a.name} <span className="font-normal text-ink-muted">applied for {a.jobTitle}</span></p>
              <label className="text-sm">
                <span className="sr-only">Status for {a.name}</span>
                <select className={input + ' !w-auto'} value={a.status} onChange={(e) => void setStatus(a._id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <p className="text-sm text-ink-muted">{a.email}{a.phone ? ` · ${a.phone}` : ''} · {fmt(a.createdAt)}</p>
            {a.coverNote && <p className="whitespace-pre-wrap text-sm">{a.coverNote}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn2} onClick={() => void download(a)}>Download resume ({a.resumeName})</button>
              {a.coverLetterName && (
                <button type="button" className={btn2} onClick={() => void download(a, true)}>Download cover letter ({a.coverLetterName})</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ContactsTab(props: TabProps) {
  const { items, error, load } = useList<AdminContact>('/admin/contacts', props)

  const toggle = async (c: AdminContact) => {
    await api(`/admin/contacts/${c._id}`, { method: 'PATCH', body: { handled: !c.handled }, token: props.token })
    void load()
  }

  return (
    <div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
        {items.length === 0 && <li className="p-5 text-sm text-ink-muted">No messages yet.</li>}
        {items.map((c) => (
          <li key={c._id} className="grid gap-1 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">{c.name} <span className="font-normal text-ink-muted">· {c.service}</span></p>
              <button type="button" className={btn2} onClick={() => void toggle(c)}>
                {c.handled ? 'Mark unhandled' : 'Mark handled'}
              </button>
            </div>
            <p className="text-sm text-ink-muted">{c.email}{c.phone ? ` · ${c.phone}` : ''}{c.company ? ` · ${c.company}` : ''} · {fmt(c.createdAt)}</p>
            <p className="whitespace-pre-wrap text-sm">{c.message}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
