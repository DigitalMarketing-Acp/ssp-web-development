import { timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import type { RequestHandler } from 'express'
import { config } from './config.js'

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export const signAdminToken = () =>
  jwt.sign({ role: 'admin' }, config.jwtSecret, { expiresIn: '8h' })

/** Expects `Authorization: Bearer <token>`. */
export const requireAdmin: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined
  try {
    if (!token) throw new Error('no token')
    jwt.verify(token, config.jwtSecret)
    next()
  } catch {
    res.status(401).json({ error: 'Unauthorized' })
  }
}
