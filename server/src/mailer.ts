import nodemailer from 'nodemailer'
import { config } from './config.js'
import { graphEnabled, sendViaGraph } from './graph.js'

const transport = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      requireTLS: config.smtp.port === 587, // Office 365 and Gmail require STARTTLS on 587
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : null

export const mailEnabled = Boolean(
  (graphEnabled || transport) && (config.notify.to.length > 0 || config.hr.to.length > 0),
)

export interface Recipients {
  to: string[]
  cc?: string[]
  bcc?: string[]
}

export interface Attachment {
  filename: string
  path: string
}

/** Sends the notification. Returns false (never throws) if email is off or fails. */
export async function notify(
  subject: string,
  text: string,
  replyTo?: string,
  attachments: Attachment[] = [],
  recipients: Recipients = config.notify,
): Promise<boolean> {
  if ((!graphEnabled && !transport) || recipients.to.length === 0) return false
  try {
    // Microsoft Graph is preferred; SMTP is the fallback when Graph is not configured.
    if (graphEnabled) {
      await sendViaGraph({ ...recipients, subject, text, replyTo, attachments })
      return true
    }
    await transport!.sendMail({
      from: config.smtp.from || config.smtp.user,
      to: recipients.to,
      cc: recipients.cc,
      bcc: recipients.bcc,
      replyTo,
      subject,
      text,
      attachments,
    })
    return true
  } catch (err) {
    console.error(
      `Email notification failed (${recipients.to.length} to, ${recipients.cc?.length ?? 0} cc, ${recipients.bcc?.length ?? 0} bcc):`,
      (err as Error).message,
    )
    return false
  }
}
