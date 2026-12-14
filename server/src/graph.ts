import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { graph as g } from './config.js'

// Sends mail through Microsoft Graph using an Entra ID app registration
// (client-credentials flow, Mail.Send application permission). No mailbox password.
//
// Flow: create a draft -> add attachments -> send. Attachments under 3 MB are added
// directly; larger ones (resume limit is 5 MB) use a Graph upload session.

export const graphEnabled = Boolean(g.tenantId && g.clientId && g.clientSecret && g.sender)

const SMALL_LIMIT = 3 * 1024 * 1024 // Graph: direct fileAttachment must be < 3 MB
const CHUNK = 320 * 1024 * 9 // upload-session chunks must be a multiple of 320 KiB (max 4 MB)

const MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

export interface GraphAttachment {
  filename: string
  path: string
}

let cached: { token: string; expires: number } | null = null

async function getToken(): Promise<string> {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token
  const res = await fetch(`${g.authUrl}/${encodeURIComponent(g.tenantId)}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: g.clientId,
      client_secret: g.clientSecret,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
  })
  if (!res.ok) throw new Error(`Graph token request failed (${res.status}): ${await errText(res)}`)
  const j = (await res.json()) as { access_token: string; expires_in: number }
  cached = { token: j.access_token, expires: Date.now() + j.expires_in * 1000 }
  return j.access_token
}

async function errText(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: { code?: string; message?: string } | string; error_description?: string }
    if (typeof j.error === 'string') return `${j.error}: ${j.error_description ?? ''}`.slice(0, 300)
    return `${j.error?.code ?? ''} ${j.error?.message ?? ''}`.trim().slice(0, 300)
  } catch {
    return res.statusText
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function call(path: string, init: RequestInit & { json?: unknown } = {}): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const token = await getToken()
    const res = await fetch(`${g.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.json !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
      body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
    })
    // 429 = throttled and NOT processed, so a retry cannot create a duplicate mail.
    if (res.status === 429 && attempt < 2) {
      const wait = Math.min(Number(res.headers.get('Retry-After')) || 2, 10)
      await sleep(wait * 1000)
      continue
    }
    if (!res.ok) {
      throw new Error(`Graph ${init.method ?? 'GET'} ${path.split('/').slice(-1)[0]} failed (${res.status}): ${await errText(res)}`)
    }
    return res
  }
}

async function addAttachment(base: string, a: GraphAttachment) {
  const data = await readFile(a.path)
  if (data.length < SMALL_LIMIT) {
    await call(`${base}/attachments`, {
      method: 'POST',
      json: {
        '@odata.type': '#microsoft.graph.fileAttachment',
        name: a.filename,
        contentType: MIME[extname(a.filename).toLowerCase()] ?? 'application/octet-stream',
        contentBytes: data.toString('base64'),
      },
    })
    return
  }
  const session = (await (
    await call(`${base}/attachments/createUploadSession`, {
      method: 'POST',
      json: { AttachmentItem: { attachmentType: 'file', name: a.filename, size: data.length } },
    })
  ).json()) as { uploadUrl: string }

  for (let start = 0; start < data.length; start += CHUNK) {
    const end = Math.min(start + CHUNK, data.length)
    // The upload URL is pre-authorised: do not send the bearer token to it.
    const res = await fetch(session.uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Length': String(end - start),
        'Content-Range': `bytes ${start}-${end - 1}/${data.length}`,
      },
      body: data.subarray(start, end),
    })
    if (!res.ok) throw new Error(`Graph attachment upload failed (${res.status}): ${await errText(res)}`)
  }
}

const addrs = (list: string[] = []) => list.map((address) => ({ emailAddress: { address } }))

export async function sendViaGraph(opts: {
  to: string[]
  cc?: string[]
  bcc?: string[]
  subject: string
  text: string
  replyTo?: string
  attachments: GraphAttachment[]
}): Promise<void> {
  const mailbox = `/users/${encodeURIComponent(g.sender)}`
  const draft = (await (
    await call(`${mailbox}/messages`, {
      method: 'POST',
      json: {
        subject: opts.subject,
        body: { contentType: 'Text', content: opts.text },
        toRecipients: addrs(opts.to),
        ccRecipients: addrs(opts.cc),
        bccRecipients: addrs(opts.bcc),
        ...(opts.replyTo ? { replyTo: [{ emailAddress: { address: opts.replyTo } }] } : {}),
      },
    })
  ).json()) as { id: string }

  const base = `${mailbox}/messages/${encodeURIComponent(draft.id)}`
  try {
    for (const a of opts.attachments) await addAttachment(base, a)
    await call(`${base}/send`, { method: 'POST' })
  } catch (err) {
    // Do not leave half-built drafts in the mailbox.
    await call(base, { method: 'DELETE' }).catch(() => undefined)
    throw err
  }
}
