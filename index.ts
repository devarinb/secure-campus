import path from 'node:path'
import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import config from './config'
import router from './routes'
import { errorHandler } from './middlewares/error-handler'

const app = express()
const port = config.port

// Security headers
app.use(helmet())

// CORS — allow the frontend origin with credentials
app.use(
	cors({
		origin: config.clientUrl,
		credentials: true
	})
)

// Trust proxy if behind one (set TRUST_PROXY=1 in env)
if (process.env.TRUST_PROXY) {
	app.set('trust proxy', 1)
}

// Rate limiter for auth endpoints (brute-force protection)
const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 20,
	standardHeaders: true,
	legacyHeaders: false,
	message: { message: 'Too many requests, please try again later.' }
})
app.use('/api/auth', authLimiter)

// Parsing
app.use(cookieParser())
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: false, limit: '100kb' }))

// API routes
app.use(router)

// Static frontend in production — before 404 so SPA fallback works
if (process.env.NODE_ENV === 'production') {
	app.use(express.static(path.join(__dirname, '..', 'client', 'dist')))
	app.get(/(.*)/, (_req, res) =>
		res.sendFile(path.resolve(__dirname, '..', 'client', 'dist', 'index.html'))
	)
} else {
	app.get('/', (_req, res) => {
		res.send('Hello from server')
	})
}

// 404 for unmatched API routes
app.use((_req, res) => {
	res.status(404).json({ message: 'Not found' })
})

// Error handler (must be last)
app.use(errorHandler)

const server = app.listen(port, () => {
	console.log(`Server started at http://localhost:${port}`)
})

// Graceful shutdown
const shutdown = () => {
	console.log('Shutting down…')
	server.close(() => process.exit(0))
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
