import { useMemo, useState } from 'react'
import { Search, ArrowRight } from 'lucide-react'
import type { Job } from '../../data/careers'
import { API_URL } from '../../lib/api'
import { Modal } from './Modal'
import { ApplyForm } from './ApplyForm'

export interface Filters {
  q: string
  location: string
  type: string
  remote: boolean
}
export const emptyFilters: Filters = { q: '', location: '', type: '', remote: false }

const fmt = (d: string) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

const field =
  'h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-[10px] bg-brand-600 font-semibold text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'

const MOBILE_LIMIT = 4

interface Props {
  jobs: Job[]
  filters: Filters
  onChange: (f: Filters) => void
}

export function OpenRoles({ jobs, filters, onChange }: Props) {
  const [selected, setSelected] = useState<Job | null>(null)
  const [applying, setApplying] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const closeModal = () => {
    setSelected(null)
    setApplying(false)
  }
  const locations = useMemo(() => Array.from(new Set(jobs.map((j) => j.location))).sort(), [jobs])
  const types: Job['type'][] = ['Full-time', 'Part-time', 'Contract', 'Internship']

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    return jobs
      .filter(
        (j) =>
          (!q || `${j.title} ${j.location} ${j.type} ${j.summary}`.toLowerCase().includes(q)) &&
          (!filters.location || j.location === filters.location) &&
          (!filters.type || j.type === filters.type) &&
          (!filters.remote || j.remote),
      )
      .sort((a, b) => b.datePosted.localeCompare(a.datePosted))
  }, [jobs, filters])

  const set = (p: Partial<Filters>) => onChange({ ...filters, ...p })

  return (
    <section id="open-roles" className="section-pad !pt-6 sm:!pt-8 lg:!pt-10 !pb-6 sm:!pb-8 lg:!pb-10 scroll-mt-24">
      <div className="container-page">
        <span className="eyebrow mb-4">Open Roles</span>
        <h2 className="text-3xl leading-tight sm:text-4xl">Find your next role</h2>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="mt-8 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-surface-soft p-4 lg:grid-cols-[2fr_1fr_1fr_auto_auto] lg:items-end"
        >
          <label className="col-span-2 block text-sm font-medium text-ink lg:col-span-1">
            Keyword
            <span className="relative mt-1 block">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="Search roles"
                className={`${field} pl-10`}
              />
            </span>
          </label>
          <label className="block text-sm font-medium text-ink">
            Location
            <select
              value={filters.location}
              onChange={(e) => set({ location: e.target.value })}
              className={`${field} mt-1`}
            >
              <option value="">All locations</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-ink">
            Employment type
            <select
              value={filters.type}
              onChange={(e) => set({ type: e.target.value })}
              className={`${field} mt-1`}
            >
              <option value="">All types</option>
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="flex h-11 items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={filters.remote}
              onChange={(e) => set({ remote: e.target.checked })}
              className="h-5 w-5 accent-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500"
            />
            Remote only
          </label>
          <button
            type="button"
            onClick={() => onChange(emptyFilters)}
            className="h-11 rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Reset filters
          </button>
        </form>

        <p className="mt-4 text-sm text-ink-muted" role="status" aria-live="polite">
          {results.length} {results.length === 1 ? 'role' : 'roles'} found
        </p>

        {results.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <p className="text-lg font-semibold text-ink">No roles match your filters</p>
            <p className="mt-1 text-sm text-ink-muted">Try different keywords or clear the filters.</p>
            <button
              type="button"
              onClick={() => onChange(emptyFilters)}
              className={`${primaryBtn} mt-5 h-11 px-5 text-sm`}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className="mt-4 hidden w-full text-left md:table">
              <caption className="sr-only">Open roles</caption>
              <thead>
                <tr className="border-b border-slate-200 text-sm text-ink-muted">
                  <th scope="col" className="py-3 pr-4 font-semibold">Title</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Type</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Date posted</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Location</th>
                  <th scope="col" className="py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map((j) => (
                  <tr key={j.id} className="border-b border-slate-100 hover:bg-surface-soft">
                    <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                      {j.title}
                      {j.openings && j.openings > 0 && (
                        <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-800">
                          {j.openings} {j.openings === 1 ? 'opening' : 'openings'}
                        </span>
                      )}
                    </th>
                    <td className="py-4 pr-4 text-sm text-ink-muted">{j.type}</td>
                    <td className="py-4 pr-4 text-sm text-ink-muted">{fmt(j.datePosted)}</td>
                    <td className="py-4 pr-4 text-sm text-ink-muted">
                      {j.location}
                      {j.remote && (
                        <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                          Remote
                        </span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(j)}
                        aria-label={`View details for ${j.title}`}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      >
                        View details <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile list (same look as the desktop table) */}
            <ul className="mt-2 md:hidden">
              {(showAll ? results : results.slice(0, MOBILE_LIMIT)).map((j) => (
                <li key={j.id} className="flex items-center justify-between gap-3 border-b border-slate-200 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="text-base font-semibold text-ink">{j.title}</h3>
                      {j.openings && j.openings > 0 && (
                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-800">
                          {j.openings} {j.openings === 1 ? 'opening' : 'openings'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      {j.type} · {j.location}
                      {j.remote ? ' · Remote' : ''}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">Posted {fmt(j.datePosted)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(j)}
                    aria-label={`View details for ${j.title}`}
                    className="-mr-2 inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    View details <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            {results.length > MOBILE_LIMIT && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="mt-4 h-11 w-full rounded-[10px] border border-slate-300 bg-white text-sm font-semibold text-ink hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:hidden"
              >
                {showAll ? `Show fewer roles` : `Show all ${results.length} roles`}
              </button>
            )}
          </>
        )}
      </div>

      {selected && (
        <Modal title={selected.title} onClose={closeModal} wide={applying}>
          {applying ? (
            <ApplyForm
              jobId={selected.id}
              jobTitle={selected.title}
              onBack={() => setApplying(false)}
            />
          ) : (
            <>
          <h3 className="pr-10 text-2xl font-bold text-ink">{selected.title}</h3>
          <p className="mt-2 text-sm text-ink-muted">
            {selected.type} · {selected.location}
            {selected.remote ? ' · Remote' : ''} · Posted {fmt(selected.datePosted)}
            {selected.openings ? ` · ${selected.openings} ${selected.openings === 1 ? 'opening' : 'openings'}` : ''}
          </p>
          <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-ink-muted">
            {selected.summary}
          </p>
          {API_URL ? (
            <button
              type="button"
              onClick={() => setApplying(true)}
              className={`${primaryBtn} mt-6 h-12 px-7`}
            >
              Apply now <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            selected.applyUrl && (
              <a
                href={selected.applyUrl}
                target={selected.applyUrl.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className={`${primaryBtn} mt-6 h-12 px-7`}
              >
                Apply now <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            )
          )}
            </>
          )}
        </Modal>
      )}
    </section>
  )
}
