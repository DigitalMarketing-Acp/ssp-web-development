import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  CheckCircle2,
  HeartHandshake,
  GraduationCap,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { Reveal } from '../components/ui/Reveal'
import { Button } from '../components/ui/Button'
import { Modal, VideoPlayer } from '../components/careers/Modal'
import { OpenRoles, emptyFilters, type Filters } from '../components/careers/OpenRoles'
import { api, API_URL } from '../lib/api'
import {
  careersMedia,
  jobs as sampleJobs,
  type Job,
  internshipTracks,
  internshipBenefits,
  awards,
  employeeStories,
} from '../data/careers'

const h2 = 'text-3xl font-extrabold leading-tight sm:text-4xl'
// Headings default to a dark colour globally, so dark sections set white explicitly.
const h2Light = `${h2} !text-white`

const perks = [
  { icon: HeartHandshake, title: 'Fair & supportive', text: 'People treated fairly and generously.' },
  { icon: GraduationCap, title: 'Learn continuously', text: 'Grow across the full revenue cycle.' },
  { icon: Sparkles, title: 'Modern technology', text: 'Analytics, automation and AI.' },
  { icon: TrendingUp, title: 'Room to advance', text: 'Build a long-term career as we scale.' },
]

function scrollToRoles() {
  document.getElementById('open-roles')?.scrollIntoView({ behavior: 'smooth' })
}

function PlayButton({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white shadow-card-hover transition-transform group-hover:scale-110"
    >
      <Play className="ml-1 h-7 w-7" fill="currentColor" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export default function Careers() {
  useSeo({
    title: 'Careers',
    description:
      'Build your career in healthcare operations with Solid State Practice. Explore open roles, internships and growth opportunities.',
  })

  // With a backend configured, jobs come from the API; otherwise from src/data/careers.ts.
  const [jobs, setJobs] = useState<Job[]>(API_URL ? [] : sampleJobs)
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [video, setVideo] = useState<{ url: string; title: string } | null>(null)
  const [award, setAward] = useState(0)

  useEffect(() => {
    if (!API_URL) return
    api<Job[]>('/jobs')
      .then(setJobs)
      .catch(() => setJobs(sampleJobs)) // no jobs DB (email-only mode) or API down: use data/careers.ts
  }, [])

  const totalOpenings = jobs.reduce((n, j) => n + (j.openings ?? 1), 0)

  return (
    <>
      {/* 1. Hero (same light style as the Home page) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/40 via-white to-white pb-10 pt-8 lg:pb-14 lg:pt-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-48 top-0 -z-10 h-96 w-96 rounded-full bg-brand-100/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/4 -z-10 h-96 w-96 rounded-full bg-cyan-100/40 blur-3xl"
        />
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/90 px-3.5 py-1.5 shadow-soft">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand-600" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-700">
                {totalOpenings > 0 ? `${totalOpenings} open positions` : 'Careers at SSP'}
              </span>
            </div>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.1] text-slate-900 sm:text-5xl lg:text-[3.5rem]">
              Build a career <span className="text-gradient-brand">that matters</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600">
              Join the team powering healthcare operations, where accuracy, innovation and genuine
              care for people shape every day.
            </p>
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Button size="lg" onClick={scrollToRoles} className="w-full shadow-card hover:shadow-card-hover sm:w-auto">
                View Open Roles <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button href="#life" variant="secondary" size="lg" className="w-full sm:w-auto">
                Life at SSP
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl border border-slate-200/70 shadow-card">
            <img
              src={careersMedia.heroImage}
              alt="SSP team members collaborating"
              className="aspect-[2/1] w-full object-cover sm:aspect-[4/3]"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* 2. Life at SSP */}
      <section id="life" className="section-pad !pt-6 sm:!pt-8 lg:!pt-10 !pb-6 sm:!pb-8 lg:!pb-10 scroll-mt-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <span className="eyebrow mb-4">Life at SSP</span>
            <h2 className={`${h2} text-ink`}>A team that supports each other</h2>
            <p className="mt-5 text-base leading-relaxed text-ink-muted">
              At Solid State Practice we treat people fairly and generously. You&rsquo;ll work with
              experienced healthcare professionals, modern technology and leaders who value your
              ideas.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-3">
              {perks.map((p) => (
                <li key={p.title} className="flex flex-col items-start gap-3 rounded-2xl bg-surface-soft p-4 sm:flex-row">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                    <p.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-ink">{p.title}</span>
                    <span className="block text-xs leading-snug text-ink-muted">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div className="relative overflow-hidden rounded-3xl shadow-card">
              <img
                src={careersMedia.officeImage}
                alt="Team members stacking their hands together in support"
                className="aspect-video w-full object-cover"
                loading="lazy"
              />
              {careersMedia.lifeVideoUrl && (
                <button
                  type="button"
                  onClick={() => setVideo({ url: careersMedia.lifeVideoUrl, title: 'Life at SSP' })}
                  aria-label="Play video: Life at SSP"
                  className="group absolute inset-0 flex items-center justify-center bg-brand-800/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-500"
                >
                  <PlayButton label="Play video" />
                </button>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Open roles */}
      <OpenRoles jobs={jobs} filters={filters} onChange={setFilters} />

      {/* 4. Internships */}
      <section className="section-pad !pt-6 sm:!pt-8 lg:!pt-10 !pb-6 sm:!pb-8 lg:!pb-10">
        <div className="container-page">
          <div className="grid items-center gap-8 rounded-[2rem] border border-brand-100 bg-brand-50 p-4 sm:p-10 lg:grid-cols-2 lg:gap-12">
            <img
              src={careersMedia.internshipImage}
              alt="Interns collaborating with their team"
              className="aspect-[2/1] w-full rounded-3xl object-cover sm:aspect-[4/3]"
              loading="lazy"
            />
            <div>
              <span className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-800">
                Internships
              </span>
              <h2 className={`${h2} mt-2 text-brand-800`}>Start your journey with us</h2>
              <ul className="mt-6 grid grid-cols-2 gap-3">
                {internshipTracks.map((t) => (
                  <li
                    key={t}
                    className="flex items-center rounded-xl bg-white px-3.5 py-3 text-[13px] font-semibold leading-snug text-brand-900 shadow-soft sm:px-4 sm:text-sm"
                  >
                    {t}
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-nowrap justify-between gap-x-2 whitespace-nowrap text-[10px] font-medium text-brand-900 sm:flex-wrap sm:justify-start sm:gap-x-5 sm:gap-y-2 sm:whitespace-normal sm:text-sm">
                {internshipBenefits.map((b) => (
                  <li key={b} className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4 text-brand-700" aria-hidden="true" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Awards (hidden until verified awards are added) */}
      {awards.length > 0 && (
        <section className="section-pad !pt-6 sm:!pt-8 lg:!pt-10 !pb-6 sm:!pb-8 lg:!pb-10" aria-labelledby="awards-title">
          <div className="container-page">
            <h2 id="awards-title" className={`${h2} text-ink`}>Awards and Recognition</h2>
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous award"
                onClick={() => setAward((a) => (a - 1 + awards.length) % awards.length)}
                className="rounded-full border border-slate-300 p-3 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1 overflow-hidden" aria-live="polite">
                <div
                  className="flex transition-transform duration-500"
                  style={{ transform: `translateX(-${award * 100}%)` }}
                >
                  {awards.map((a, i) => (
                    <figure
                      key={a.title}
                      className="grid w-full shrink-0 items-center gap-6 sm:grid-cols-2"
                      aria-hidden={i !== award}
                    >
                      <img src={a.image} alt={a.title} className="aspect-[2/1] w-full rounded-3xl object-cover sm:aspect-[4/3]" loading="lazy" />
                      <figcaption>
                        <h3 className="text-2xl font-bold text-ink">{a.title}</h3>
                        <p className="mt-3 text-ink-muted">{a.description}</p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
              <button
                type="button"
                aria-label="Next award"
                onClick={() => setAward((a) => (a + 1) % awards.length)}
                className="rounded-full border border-slate-300 p-3 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 6. Employee stories (hidden until real stories are added) */}
      {employeeStories.length > 0 && (
        <section className="section-pad !pt-6 sm:!pt-8 lg:!pt-10 !pb-6 sm:!pb-8 lg:!pb-10 bg-brand-800 text-white">
          <div className="container-page py-2">
            <h2 className={h2Light}>Employee Stories</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {employeeStories.map((s) => (
                <li key={s.name}>
                  <button
                    type="button"
                    onClick={() => setVideo({ url: s.videoUrl, title: `${s.name}, ${s.role}` })}
                    aria-label={`Play story: ${s.name}, ${s.role}`}
                    className="group relative block aspect-[3/4] w-full overflow-hidden rounded-3xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-400"
                  >
                    <img src={s.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                    <span className="absolute inset-0 bg-gradient-to-t from-brand-800 via-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <PlayButton label="Play" />
                    </span>
                    <span className="absolute inset-x-0 bottom-0 p-5">
                      <span className="block text-lg font-bold">{s.name}</span>
                      <span className="block text-sm text-brand-100">{s.role}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 8. Workplace culture */}
      <section className="section-pad !pt-6 sm:!pt-8 lg:!pt-10 !pb-6 sm:!pb-8 lg:!pb-10 bg-brand-800 text-white">
        <div className="container-page grid items-center gap-10 py-2 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className={h2Light}>Workplace culture</h2>
            <p className="mt-5 text-base leading-relaxed text-brand-100">
              We hold ourselves to high standards of accuracy and integrity, embrace new technology
              as we grow, and stay easy to work with, for our clients and for each other.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {careersMedia.collage.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                className={`aspect-square w-full rounded-3xl object-cover ${i % 2 ? 'translate-y-4' : ''}`}
              />
            ))}
          </div>
        </div>
      </section>

      {video && (
        <Modal title={video.title} onClose={() => setVideo(null)} wide>
          <h3 className="pr-10 text-xl font-bold text-ink">{video.title}</h3>
          <VideoPlayer url={video.url} title={video.title} />
        </Modal>
      )}
    </>
  )
}
