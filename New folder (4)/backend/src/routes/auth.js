const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { buildFingerprint } = require('../utils/fingerprint')

const router = express.Router()

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: 'No token provided' })
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret')
    req.user = decoded
    next()
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' })
  }
}


router.post('/register', async (req, res) => {
  try {
    const { email, password, username, phone, deviceInfo } = req.body

    if (!email || !password || !username) {
      return res.status(400).json({ message: 'Missing required fields' })
    }

    const existing = User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already registered' })

    const existingUsername = User.findOne({ username })
    if (existingUsername) return res.status(400).json({ message: 'Username already taken' })

    const passwordHash = await bcrypt.hash(password, 10)
    const { fingerprint, ip, ua } = buildFingerprint(req, deviceInfo || {})

    const user = User.create({
      email,
      passwordHash,
      username,
      phone: phone || undefined,
      emailVerified: true,
      devices: [{ deviceId: fingerprint, ip, userAgent: ua }]
    })

    const token = jwt.sign(
      { uid: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'devsecret',
      { expiresIn: '7d' }
    )

    res.json({ token, user: { id: user.id, email: user.email, username: user.username, role: user.role } })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ message: err.message || 'Server error' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password, deviceInfo } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Missing email/password' })

    const user = User.findOne({ email })
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })

    if (user.bans?.emailBanned) return res.status(403).json({ message: 'Account banned' })

    const { fingerprint, ip, ua } = buildFingerprint(req, deviceInfo || {})

    if (user.bans?.hwidBanned) {
      const knownDevice = user.devices.some(d => d.deviceId === fingerprint)
      if (knownDevice) {
        return res.status(403).json({ message: 'Device banned (HWID)' })
      }
    }

    if (user.bans?.ipBanned && user.devices.some(d => d.ip === ip)) {
      return res.status(403).json({ message: 'IP banned' })
    }

    const ok = await bcrypt.compare(password, user.passwordHash || '')
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' })

    // attach device if new
    if (!user.devices.some(d => d.deviceId === fingerprint)) {
      user.devices.push({ deviceId: fingerprint, ip, userAgent: ua })
      User.update(user.id, { devices: user.devices })
    }

    const token = jwt.sign(
      { uid: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'devsecret',
      { expiresIn: '7d' }
    )

    res.json({ token, user: { id: user.id, email: user.email, username: user.username, role: user.role } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get current user
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = User.findById(req.user.uid)
    if (!user) return res.status(404).json({ message: 'User not found' })
    
    // Remove sensitive data
    const safeUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      phone: user.phone,
      discordId: user.discordId,
      discordTag: user.discordTag,
      emailVerified: user.emailVerified,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
    res.json({ user: safeUser })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
