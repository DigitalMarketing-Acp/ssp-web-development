import { createHash, randomBytes, randomInt } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from './config.js'

// Self-contained image captcha: no database or third-party service needed.
// The token is a signed JWT holding a hash of the answer; each token works once.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789' // no look-alikes (0/o, 1/l/i)
const used = new Map<string, number>() // jti -> expiry (ms)

const hash = (text: string, jti: string) =>
  createHash('sha256').update(`${text.toLowerCase()}|${jti}|${config.jwtSecret}`).digest('hex')

export function createCaptcha() {
  const text = Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')
  const jti = randomBytes(8).toString('hex')
  const token = jwt.sign({ h: hash(text, jti), jti }, config.jwtSecret, { expiresIn: '10m' })

  const colors = ['#d62d20', '#b8291c', '#c0392b', '#a93226']
  const letters = [...text]
    .map((ch, i) => {
      const x = 22 + i * 28 + randomInt(-3, 4)
      const y = 40 + randomInt(-4, 5)
      const rot = randomInt(-18, 19)
      return `<text x="${x}" y="${y}" font-size="${randomInt(30, 38)}" font-family="Arial,sans-serif" font-style="italic" font-weight="700" fill="${colors[randomInt(colors.length)]}" transform="rotate(${rot} ${x} ${y})">${ch}</text>`
    })
    .join('')
  const lines = Array.from({ length: 4 }, () => {
    const c = colors[randomInt(colors.length)]
    return `<line x1="${randomInt(0, 40)}" y1="${randomInt(8, 52)}" x2="${randomInt(120, 170)}" y2="${randomInt(8, 52)}" stroke="${c}" stroke-opacity="0.35" stroke-width="1"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="56" viewBox="0 0 170 56">${lines}${letters}</svg>`
  return { svg, token }
}

export function verifyCaptcha(answer: string, token: string): boolean {
  const now = Date.now()
  for (const [k, exp] of used) if (exp < now) used.delete(k)
  try {
    const p = jwt.verify(token, config.jwtSecret) as { h?: string; jti?: string }
    if (!p.h || !p.jti || used.has(p.jti)) return false
    used.set(p.jti, now + 11 * 60 * 1000)
    return hash(answer.trim(), p.jti) === p.h
  } catch {
    return false
  }
}
