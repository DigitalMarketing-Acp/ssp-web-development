import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}

/** Accessible modal: Esc closes, focus is trapped and returned on close. */
export function Modal({ title, onClose, children, wide }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const root = ref.current
    const focusables = () =>
      root
        ? Array.from(
            root.querySelectorAll<HTMLElement>(
              'a[href],button:not([disabled]),iframe,video,[tabindex]:not([tabindex="-1"])',
            ),
          )
        : []
    focusables()[0]?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab') return
      const f = focusables()
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-800/80 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-white p-6 shadow-card-hover sm:p-8 ${
          wide ? 'max-w-4xl' : 'max-w-xl'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-ink-muted hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  )
}

/** Renders a video URL: YouTube/Vimeo as iframe, otherwise native <video>. */
export function VideoPlayer({ url, title }: { url: string; title: string }) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/)
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  const embed = yt
    ? `https://www.youtube.com/embed/${yt[1]}?autoplay=1`
    : vimeo
      ? `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`
      : null
  return embed ? (
    <iframe
      src={embed}
      title={title}
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
      className="mt-6 aspect-video w-full rounded-2xl"
    />
  ) : (
    <video src={url} controls autoPlay className="mt-6 aspect-video w-full rounded-2xl bg-black" />
  )
}
