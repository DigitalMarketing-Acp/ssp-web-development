import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import mongoose from 'mongoose'
import multer from 'multer'
import { config, state } from './config.js'
import { adminRouter } from './routes/admin.js'
import { publicRouter } from './routes/public.js'

const app = express()
app.set('trust proxy', 1)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(
  cors({
    origin(origin, cb) {
      // Allow non-browser requests (no Origin header) and the listed frontend origins.
      // Outside production, also allow any localhost / 127.0.0.1 port for local development.
      const localDev =
        process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin ?? '')
      cb(null, !origin || localDev || config.corsOrigins.includes(origin))
    },
  }),
)
app.use(express.json({ limit: '100kb' }))

// Express 5 forwards async handler rejections to the error middleware below.
app.use('/api/admin', adminRouter)
app.use('/api', publicRouter)
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Resume must be 5 MB or smaller.' : 'Invalid upload.'
    res.status(400).json({ error: msg })
    return
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong.' })
}
app.use(onError)

if (config.mongoUri) {
  await mongoose.connect(config.mongoUri)
  state.dbReady = true
} else {
  console.warn('MONGODB_URI not set: running in email-only mode (no jobs API / admin).')
}
app.listen(config.port, () => console.log(`SSP API listening on :${config.port}`))
