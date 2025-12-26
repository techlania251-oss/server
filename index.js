import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import nodemailer from 'nodemailer'
import { MongoClient } from 'mongodb'
import { welcomeTemplate, loginTemplate, orderTemplate } from './templates.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN

if (!ALLOWED_ORIGIN || ALLOWED_ORIGIN === '*' || ALLOWED_ORIGIN === 'all') {
  app.use(cors())
} else {
  app.use(cors({ origin: ALLOWED_ORIGIN }))
}
app.use(express.json({ limit: '1mb' }))

let mongoClient = null
let logs = null
async function initMongo() {
  try {
    if (!process.env.MONGODB_URI) return
    mongoClient = new MongoClient(process.env.MONGODB_URI)
    await mongoClient.connect()
    const db = mongoClient.db(process.env.MONGODB_DB || 'ecomee')
    logs = db.collection('email_logs')
  } catch (_) {}
}

function createTransport() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass) throw new Error('SMTP not configured')
  const service = process.env.SMTP_SERVICE
  if (service) {
    return nodemailer.createTransport({ service, auth: { user, pass } })
  }
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } })
}

async function sendMail({ to, subject, html }) {
  const transporter = createTransport()
  const from = process.env.FROM_EMAIL || process.env.SMTP_USER
  const info = await transporter.sendMail({ from, to, subject, html })
  if (logs) await logs.insertOne({ to, subject, html, messageId: info.messageId, at: new Date() })
  return { ok: true }
}

app.post('/email/welcome', async (req, res) => {
  try {
    const { email, name } = req.body || {}
    if (!email) return res.status(400).json({ error: 'email required' })
    const subject = 'Welcome to Techlania'
    const html = welcomeTemplate({ name })
    await sendMail({ to: email, subject, html })
    res.json({ ok: true })
  } catch (e) {
    console.error('WELCOME_EMAIL_ERROR', e)
    res.status(500).json({ error: e.message || 'send failed' })
  }
})

app.post('/email/login', async (req, res) => {
  try {
    const { email, name } = req.body || {}
    if (!email) return res.status(400).json({ error: 'email required' })
    const subject = 'Login Notification'
    const html = loginTemplate({ name })
    await sendMail({ to: email, subject, html })
    res.json({ ok: true })
  } catch (e) {
    console.error('LOGIN_EMAIL_ERROR', e)
    res.status(500).json({ error: e.message || 'send failed' })
  }
})

app.post('/email/order', async (req, res) => {
  try {
    const { email, name, orderNo, total, items } = req.body || {}
    if (!email || !orderNo) return res.status(400).json({ error: 'email and orderNo required' })
    const subject = `Order Confirmation #${orderNo}`
    const html = orderTemplate({ name, orderNo, total, items })
    await sendMail({ to: email, subject, html })
    res.json({ ok: true })
  } catch (e) {
    console.error('ORDER_EMAIL_ERROR', e)
    res.status(500).json({ error: e.message || 'send failed' })
  }
})

app.get('/health', async (req, res) => {
  try {
    const host = process.env.SMTP_HOST
    const port = Number(process.env.SMTP_PORT || 587)
    const user = process.env.SMTP_USER
    const hasCreds = Boolean((host || process.env.SMTP_SERVICE) && user && process.env.SMTP_PASS)
    let smtpOk = false
    if (hasCreds) {
      const tx = createTransport()
      try { smtpOk = await tx.verify().then(() => true).catch(() => false) } catch (_) {}
    }
    res.json({ ok: true, smtpConfigured: hasCreds, smtpVerified: smtpOk, port })
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message || 'error' })
  }
})

initMongo().finally(() => {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Email server listening on http://localhost:${PORT}`)
  })
})
