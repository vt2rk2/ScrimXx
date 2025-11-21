const express = require('express')
const jwt = require('jsonwebtoken')
const Tournament = require('../models/Tournament')
const User = require('../models/User')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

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

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/tournaments'
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'tournament-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  }
})

// Get all tournaments
router.get('/', async (req, res) => {
  try {
    const tournaments = Tournament.find()
    // Populate createdBy manually
    const tournamentsWithUsers = tournaments.map(t => {
      if (t.createdBy) {
        const creator = User.findById(t.createdBy)
        if (creator) {
          t.createdBy = {
            _id: creator.id,
            username: creator.username,
            email: creator.email
          }
        }
      }
      return t
    })
    res.json({ tournaments: tournamentsWithUsers })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get single tournament
router.get('/:id', async (req, res) => {
  try {
    const tournament = Tournament.findById(parseInt(req.params.id))
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' })
    
    // Populate createdBy and players manually
    if (tournament.createdBy) {
      const creator = User.findById(tournament.createdBy)
      if (creator) {
        tournament.createdBy = {
          _id: creator.id,
          username: creator.username,
          email: creator.email
        }
      }
    }
    
    if (tournament.players && tournament.players.length > 0) {
      tournament.players = tournament.players.map(playerId => {
        const player = User.findById(playerId)
        return player ? {
          _id: player.id,
          username: player.username,
          email: player.email
        } : null
      }).filter(Boolean)
    }
    
    res.json({ tournament })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Create tournament (admin only)
router.post('/', verifyToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, game, gameCode, prize, prizeCurrency, date, endDate, description, allowAll, minRank, season, maxPlayers } = req.body

    if (!title || !game || !prize || !date) {
      return res.status(400).json({ message: 'Missing required fields' })
    }

    let imageUrl = null
    if (req.file) {
      imageUrl = `/uploads/tournaments/${req.file.filename}`
    }

    const tournament = Tournament.create({
      title,
      game,
      gameCode,
      prize: parseFloat(prize),
      prizeCurrency: prizeCurrency || 'SAR',
      date,
      endDate: endDate || null,
      description,
      imageUrl,
      allowAll: allowAll === 'true' || allowAll === true,
      minRank,
      season,
      maxPlayers: maxPlayers ? parseInt(maxPlayers) : null,
      createdBy: parseInt(req.user.uid)
    })

    res.status(201).json({ tournament })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update tournament (admin only)
router.put('/:id', verifyToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params
    const { title, game, gameCode, prize, prizeCurrency, date, endDate, description, allowAll, minRank, season, maxPlayers, status } = req.body

    const tournament = Tournament.findById(parseInt(id))
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' })
    }

    const updateData = {}
    if (title) updateData.title = title
    if (game) updateData.game = game
    if (gameCode !== undefined) updateData.gameCode = gameCode
    if (prize) updateData.prize = parseFloat(prize)
    if (prizeCurrency) updateData.prizeCurrency = prizeCurrency
    if (date) updateData.date = date
    if (endDate !== undefined) updateData.endDate = endDate
    if (description !== undefined) updateData.description = description
    if (allowAll !== undefined) updateData.allowAll = allowAll === 'true' || allowAll === true
    if (minRank !== undefined) updateData.minRank = minRank
    if (season !== undefined) updateData.season = season
    if (maxPlayers !== undefined) updateData.maxPlayers = maxPlayers ? parseInt(maxPlayers) : null
    if (status) updateData.status = status

    if (req.file) {
      // Delete old image if exists
      if (tournament.imageUrl) {
        const oldImagePath = path.join(__dirname, '..', tournament.imageUrl)
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath)
        }
      }
      updateData.imageUrl = `/uploads/tournaments/${req.file.filename}`
    }

    const updated = Tournament.update(parseInt(id), updateData)
    res.json({ tournament: updated })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete tournament (admin only)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const tournament = Tournament.findById(parseInt(id))
    
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' })
    }

    // Delete image if exists
    if (tournament.imageUrl) {
      const imagePath = path.join(__dirname, '..', tournament.imageUrl)
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath)
      }
    }

    Tournament.delete(parseInt(id))
    res.json({ message: 'Tournament deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Join tournament
router.post('/:id/join', verifyToken, async (req, res) => {
  try {
    const { id } = req.params
    const tournament = Tournament.findById(parseInt(id))
    
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' })
    }

    const players = tournament.players || []
    if (players.includes(req.user.uid)) {
      return res.status(400).json({ message: 'Already joined' })
    }

    if (tournament.maxPlayers && players.length >= tournament.maxPlayers) {
      return res.status(400).json({ message: 'Tournament is full' })
    }

    players.push(req.user.uid)
    const updated = Tournament.update(parseInt(id), { players })

    res.json({ message: 'Joined tournament', tournament: updated })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
