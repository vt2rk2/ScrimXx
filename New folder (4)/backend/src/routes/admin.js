const express = require('express')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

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

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
  try {
    const user = User.findById(req.user.uid)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }
    next()
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
}

// Get all admins
router.get('/admins', verifyToken, requireAdmin, async (req, res) => {
  try {
    const db = require('../database')
    const admins = db.prepare('SELECT id, email, username, role, createdAt FROM users WHERE role = ?').all('admin')
    res.json({ admins })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Add admin by email
router.post('/admins', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { email } = req.body
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' })
    }

    const user = User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'User is already an admin' })
    }

    const updated = User.update(user.id, { role: 'admin' })
    res.json({ message: 'Admin added successfully', user: updated })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Remove admin by email
router.delete('/admins', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { email } = req.body
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' })
    }

    const user = User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role !== 'admin') {
      return res.status(400).json({ message: 'User is not an admin' })
    }

    // Prevent removing yourself
    if (user.id.toString() === req.user.uid) {
      return res.status(400).json({ message: 'Cannot remove yourself as admin' })
    }

    const updated = User.update(user.id, { role: 'user' })
    res.json({ message: 'Admin removed successfully', user: updated })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router

