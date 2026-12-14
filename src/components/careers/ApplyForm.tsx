import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, CheckCircle2, FileText, Loader2, RefreshCw, ShieldCheck, User } from 'lucide-react'
import { api } from '../../lib/api'

interface Props {
  jobId: string
  jobTitle: string
  onBack: () => void
}

const inputCls =
  'mt-1.5 block h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-ink placeholder:text-slate-400 transition-colors hover:border-slate-400 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40'

function Step({
  n,
  icon: Icon,
  title,
  hint,
  children,
}: {
  n: number
  icon: typeof User
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <fieldset className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
          {n}
        </span>
        <div>
          <h4 className="flex items-center gap-2 text-base font-bold text-ink">
            <Icon className="h-4 w-4 text-brand-600" aria-hidden="true" />
            {title}
          </h4>
          {hint && <p className="text-xs text-ink-muted">{hint}</p>}
        </div>
      </div>
      {children}
    </fieldset>
  )
}

const Label = ({ children, required }: { children: ReactNode; required?: boolean }) => (
  <span className="text-sm font-semibold text-ink">
    {children}
    {required && <span className="text-brand-600"> *</span>}
  </span>
)

function FileField({
  name,
  label,
  required,
}: {
  name: string
  label: string
  required?: boolean
}) {
  const [fileName, setFileName] = useState('')
  return (
    <label className="block">
      <Label required={required}>{label}</Label>
      <span className="mt-1.5 flex flex-wrap items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 transition-colors focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30 hover:border-slate-400">
        <FileText
          className={`h-6 w-6 shrink-0 ${fileName ? 'text-green-600' : 'text-slate-400'}`}
          aria-hidden="true"
        />
        <span className="min-w-[10rem] flex-1">
          <span className="block truncate text-sm font-medium text-ink">
            {fileName || 'No file chosen'}
          </span>
          <span className="block text-xs text-ink-muted">PDF, DOC or DOCX, max 5 MB</span>
        </span>
        <span className="shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-ink">
          {fileName ? 'Change' : 'Choose file'}
        </span>
        <input
          name={name}
          type="file"
          required={required}
          accept=".pdf,.doc,.docx"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
          className="sr-only"
        />
      </span>
    </label>
  )
}

export function ApplyForm({ jobId, jobTitle, onBack }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [captcha, setCaptcha] = useState<{ svg: string; token: string } | null>(null)

  const loadCaptcha = useCallback(async () => {
    setCaptcha(null)
    try {
      setCaptcha(await api<{ svg: string; token: string }>('/captcha'))
    } catch {
      setError('Could not load the captcha. Please check your connection and reload.')
    }
  }, [])

  useEffect(() => {
    void loadCaptcha()
  }, [loadCaptcha])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!captcha) return
    const form = new FormData(e.currentTarget)
    form.set('jobId', jobId)
    form.set('jobTitle', jobTitle)
    form.set('captchaToken', captcha.token)
    // An empty optional file input still sends an empty part; drop it.
    const cover = form.get('coverLetter')
    if (cover instanceof File && cover.size === 0) form.delete('coverLetter')
    setBusy(true)
    setError('')
    try {
      await api('/applications', { form })
      setDone(true)
    } catch (err) {
      setError((err as Error).message)
      void loadCaptcha() // each captcha works once
      const box = formRef.current?.elements.namedItem('captcha')
      if (box instanceof HTMLInputElement) box.value = ''
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div role="status" className="py-12 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-9 w-9 text-green-600" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-2xl font-bold text-ink">Application received</h3>
        <p className="mx-auto mt-2 max-w-md text-ink-muted">
          Thank you for applying for <strong className="text-ink">{jobTitle}</strong>. Our HR team
          will review your resume and get in touch.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-7 rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          Back to job details
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={submit}>
      <div className="flex items-start gap-3 border-b border-slate-200 pb-5 pr-10">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to job details"
          className="mt-0.5 rounded-full border border-slate-200 p-2 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
            Applying for
          </p>
          <h3 className="text-xl font-extrabold leading-snug text-ink sm:text-2xl">{jobTitle}</h3>
        </div>
      </div>

      <Step n={1} icon={User} title="Basic Info" hint="We will use these details to contact you.">
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <label className="block">
            <Label required>First Name</Label>
            <input name="firstName" required maxLength={60} autoComplete="given-name" className={inputCls} />
          </label>
          <label className="block">
            <Label required>Last Name</Label>
            <input name="lastName" required maxLength={60} autoComplete="family-name" className={inputCls} />
          </label>
          <label className="block">
            <Label required>Email</Label>
            <input name="email" type="email" required maxLength={200} autoComplete="email" className={inputCls} />
          </label>
          <label className="block">
            <Label required>Phone</Label>
            <input name="phone" type="tel" required minLength={5} maxLength={40} autoComplete="tel" className={inputCls} />
          </label>
        </div>
      </Step>

      <Step n={2} icon={FileText} title="Attachment Information">
        <div className="grid gap-4">
          <FileField key={`r${resetKey}`} name="resume" label="Resume" required />
          <FileField key={`c${resetKey}`} name="coverLetter" label="Cover Letter (optional)" />
        </div>
      </Step>

      <Step n={3} icon={ShieldCheck} title="Captcha" hint="Type the characters shown in the image.">
        <div className="flex flex-wrap items-end gap-4">
          <label className="block min-w-[200px] flex-1">
            <Label required>Captcha</Label>
            <input
              name="captcha"
              required
              maxLength={10}
              autoComplete="off"
              autoCapitalize="none"
              placeholder="Type below image text"
              className={inputCls}
            />
          </label>
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-[170px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {captcha ? (
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(captcha.svg)}`}
                  alt="Captcha: type the characters you see"
                  width={170}
                  height={56}
                />
              ) : (
                <Loader2 className="h-5 w-5 animate-spin text-ink-soft" aria-hidden="true" />
              )}
            </div>
            <button
              type="button"
              onClick={() => void loadCaptcha()}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Reload
            </button>
          </div>
        </div>
      </Step>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="reset"
          onClick={() => {
            setError('')
            setResetKey((k) => k + 1) // remount file fields so their file names clear
            void loadCaptcha()
          }}
          className="h-12 rounded-xl border border-slate-300 bg-white px-7 font-semibold text-ink hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={busy || !captcha}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-10 font-semibold text-white shadow-sm hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
          {busy ? 'Submitting…' : 'Submit application'}
        </button>
      </div>
    </form>
  )
}
