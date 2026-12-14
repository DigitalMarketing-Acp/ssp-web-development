import 'dotenv/config'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Reads a comma/semicolon separated list of email addresses from an env var. */
function emails(name: string): string[] {
  const out: string[] = []
  for (const raw of (process.env[name] ?? '').split(/[;,]/)) {
    const v = raw.trim()
    if (!v) continue
    if (EMAIL_RE.test(v)) out.push(v)
    else console.warn(`Ignoring invalid email in ${name}`)
  }
  return [...new Set(out)]
}

function required(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`Missing required env var ${name} (see .env.example)`)
  return v
}

const hrTo = emails('HR_EMAIL')

export const config = {
  port: Number(process.env.PORT ?? 4000),
  // Optional: without MongoDB the server runs in "email-only" mode (applications and
  // contact messages are emailed; jobs API and admin panel are disabled).
  mongoUri: process.env.MONGODB_URI ?? '',
  corsOrigins: (process.env.CORS_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  adminEmail: required('ADMIN_EMAIL').toLowerCase(),
  adminPassword: required('ADMIN_PASSWORD'),
  jwtSecret: required('JWT_SECRET'),
  // Contact-form messages.
  notify: { to: emails('NOTIFY_EMAIL') },
  // Job applications: one or more HR recipients, plus optional CC / BCC.
  // HR_EMAIL falls back to NOTIFY_EMAIL when unset. Separate several addresses with commas.
  hr: {
    to: hrTo.length ? hrTo : emails('NOTIFY_EMAIL'),
    cc: emails('HR_CC'),
    bcc: emails('HR_BCC'),
  },
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? '',
  },
}

// Microsoft Graph (preferred over SMTP): Entra ID app registration, Mail.Send application permission.
export const graph = {
  tenantId: process.env.GRAPH_TENANT_ID ?? '',
  clientId: process.env.GRAPH_CLIENT_ID ?? '',
  clientSecret: process.env.GRAPH_CLIENT_SECRET ?? '',
  sender: process.env.GRAPH_SENDER ?? '', // the mailbox mail is sent from
  baseUrl: process.env.GRAPH_BASE_URL ?? 'https://graph.microsoft.com/v1.0',
  authUrl: process.env.GRAPH_AUTH_URL ?? 'https://login.microsoftonline.com',
}

/** Set to true by index.ts once MongoDB is connected. */
export const state = { dbReady: false }
