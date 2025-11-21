const express = require('express')
const User = require('../models/User')

const router = express.Router()

// simple admin middleware (very basic for now)
function adminOnly(req, res, next) {
  const adminKey = req.headers['x-admin-key']
  if (!adminKey || adminKey !== (process.env.ADMIN_KEY || 'devadmin')) {
    return res.status(403).json({ message: 'Forbidden' })
  }
  next()
}

// multi-ban: email, ip, hwid, device tokens
router.post('/ban/:userId', adminOnly, async (req, res) => {
  try {
    const { userId } = req.params
    const { emailBanned, ipBanned, hwidBanned } = req.body

    const user = User.findById(parseInt(userId))
    if (!user) return res.status(404).json({ message: 'User not found' })

    const bans = {
      ...user.bans,
      emailBanned: !!emailBanned,
      ipBanned: !!ipBanned,
      hwidBanned: !!hwidBanned
    }

    const updated = User.update(parseInt(userId), { bans })
    res.json({ message: 'User updated', bans: updated.bans })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
