const express = require('express')
const jwt = require('jsonwebtoken')
const Tournament = require('../models/Tournament')
const Team = require('../models/Team')
const TeamInvitation = require('../models/TeamInvitation')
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

// Configure multer for team logo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/teams'
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'team-' + uniqueSuffix + path.extname(file.originalname))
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


router.get('/test', (req, res) => {
  res.json({ message: 'Teams route is working' })
})


router.get('/tournament/:tournamentId', async (req, res) => {
  try {
    const { tournamentId } = req.params
    const teams = Team.findByTournament(parseInt(tournamentId))
    

    const teamsWithUsers = teams.map(team => {
      const captain = User.findById(team.captainId)
      const members = team.members.map(memberId => User.findById(memberId)).filter(Boolean)
      
      return {
        ...team,
        captain: captain ? { id: captain.id, username: captain.username, email: captain.email } : null,
        members: members.map(m => ({ id: m.id, username: m.username, email: m.email }))
      }
    })
    
    res.json({ teams: teamsWithUsers })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Create team (for tournaments > 1v1)
router.post('/tournament/:tournamentId', verifyToken, upload.single('logo'), async (req, res) => {
  try {
    const { tournamentId } = req.params
    const { name } = req.body
    
    console.log('POST /api/teams/tournament/:tournamentId - Creating team')
    console.log('Tournament ID:', tournamentId)
    console.log('Team name:', name)
    console.log('User ID:', req.user?.uid)
    
    if (!name) {
      return res.status(400).json({ message: 'Team name is required' })
    }

    const tournament = Tournament.findById(parseInt(tournamentId))
    if (!tournament) {
      console.log('Tournament not found:', tournamentId)
      return res.status(404).json({ message: 'Tournament not found' })
    }
    
    console.log('Tournament found:', tournament.title)

    // Check if tournament mode requires teams
    const mode = tournament.season || '1v1'
    if (mode === '1v1') {
      return res.status(400).json({ message: '1v1 tournaments do not require teams' })
    }

    // Check if user already has a team in this tournament
    const existingTeams = Team.findByTournament(parseInt(tournamentId))
    console.log('Existing teams:', existingTeams.length)
    console.log('User ID:', req.user.uid, 'Type:', typeof req.user.uid)
    
    const userHasTeam = existingTeams.some(team => {
      const isCaptain = team.captainId === req.user.uid.toString() || team.captainId === parseInt(req.user.uid)
      const isMember = team.members && (
        team.members.includes(req.user.uid.toString()) || 
        team.members.includes(parseInt(req.user.uid))
      )
      console.log('Team:', team.id, 'Captain:', team.captainId, 'Members:', team.members, 'IsCaptain:', isCaptain, 'IsMember:', isMember)
      return isCaptain || isMember
    })
    
    console.log('User has team:', userHasTeam)
    
    if (userHasTeam) {
      return res.status(400).json({ message: 'You already have a team in this tournament' })
    }

    let logoUrl = null
    if (req.file) {
      logoUrl = `/uploads/teams/${req.file.filename}`
    }

    const team = Team.create({
      tournamentId: parseInt(tournamentId),
      name,
      logoUrl,
      captainId: parseInt(req.user.uid),
      members: []
    })

    // Add team to tournament players
    const players = tournament.players || []
    if (!players.includes(team.id.toString())) {
      players.push(team.id.toString())
    }
    Tournament.update(parseInt(tournamentId), { players })

    res.status(201).json({ team })
  } catch (err) {
    console.error('Error creating team:', err)
    res.status(500).json({ message: err.message || 'Server error' })
  }
})

// Join tournament as solo (1v1)
router.post('/tournament/:tournamentId/solo', verifyToken, async (req, res) => {
  try {
    const { tournamentId } = req.params
    const { gameUsername } = req.body

    if (!gameUsername) {
      return res.status(400).json({ message: 'Game username is required' })
    }

    const tournament = Tournament.findById(parseInt(tournamentId))
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' })
    }

    const mode = tournament.season || '1v1'
    if (mode !== '1v1') {
      return res.status(400).json({ message: 'This tournament requires a team' })
    }

    const players = tournament.players || []
    if (players.includes(req.user.uid)) {
      return res.status(400).json({ message: 'Already joined' })
    }

    if (tournament.maxPlayers && players.length >= tournament.maxPlayers) {
      return res.status(400).json({ message: 'Tournament is full' })
    }

    players.push(req.user.uid)
    const updated = Tournament.update(parseInt(tournamentId), { players })

    res.json({ message: 'Joined tournament', tournament: updated })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Invite player to team
router.post('/:teamId/invite', verifyToken, async (req, res) => {
  try {
    const { teamId } = req.params
    const { username } = req.body

    if (!username) {
      return res.status(400).json({ message: 'Username is required' })
    }

    const team = Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ message: 'Team not found' })
    }

    if (team.captainId !== req.user.uid) {
      return res.status(403).json({ message: 'Only team captain can invite players' })
    }

    const tournament = Tournament.findById(team.tournamentId)
    const mode = tournament.season || '1v1'
    const maxTeamSize = parseInt(mode.split('v')[0])
    const currentTeamSize = 1 + team.members.length // captain + members

    if (currentTeamSize >= maxTeamSize) {
      return res.status(400).json({ message: 'Team is full' })
    }

    const invitee = User.findOne({ username })
    if (!invitee) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (invitee.id === req.user.uid) {
      return res.status(400).json({ message: 'Cannot invite yourself' })
    }

    if (team.members.includes(invitee.id)) {
      return res.status(400).json({ message: 'User is already in the team' })
    }

    // Check for existing pending invitation
    const existingInvitations = TeamInvitation.findByTeam(teamId)
    const hasPendingInvitation = existingInvitations.some(
      inv => inv.inviteeId === invitee.id && inv.status === 'pending'
    )

    if (hasPendingInvitation) {
      return res.status(400).json({ message: 'Invitation already sent' })
    }

    const invitation = TeamInvitation.create({
      teamId,
      inviterId: req.user.uid,
      inviteeId: invitee.id,
      status: 'pending'
    })

    res.json({ message: 'Invitation sent', invitation })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get team invitations (sent by team) - must be before /invitations
router.get('/:teamId/invitations', verifyToken, async (req, res) => {
  try {
    const { teamId } = req.params
    const team = Team.findById(teamId)
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' })
    }

    if (team.captainId !== req.user.uid.toString()) {
      return res.status(403).json({ message: 'Only team captain can view invitations' })
    }

    const invitations = TeamInvitation.findByTeam(teamId)
    
    // Populate invitee info
    const invitationsWithDetails = invitations.map(inv => {
      const invitee = User.findById(inv.inviteeId)
      return {
        ...inv,
        invitee: invitee ? {
          id: invitee.id,
          username: invitee.username,
          email: invitee.email
        } : null
      }
    })
    
    res.json({ invitations: invitationsWithDetails })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get user invitations (received by user)
router.get('/invitations', verifyToken, async (req, res) => {
  try {
    console.log('GET /api/teams/invitations - User ID:', req.user?.uid)
    const invitations = TeamInvitation.findByInvitee(req.user.uid)
    console.log('Found invitations:', invitations.length)
    
    // Populate team and inviter info
    const invitationsWithDetails = invitations.map(inv => {
      const team = Team.findById(inv.teamId)
      const inviter = User.findById(inv.inviterId)
      const tournament = team ? Tournament.findById(team.tournamentId) : null
      
      return {
        ...inv,
        team: team ? {
          id: team.id,
          name: team.name,
          logoUrl: team.logoUrl,
          tournament: tournament ? {
            id: tournament.id,
            title: tournament.title,
            game: tournament.game
          } : null
        } : null,
        inviter: inviter ? {
          id: inviter.id,
          username: inviter.username
        } : null
      }
    })
    
    res.json({ invitations: invitationsWithDetails })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Accept/Reject invitation
router.post('/invitations/:invitationId/respond', verifyToken, async (req, res) => {
  try {
    const { invitationId } = req.params
    const { action } = req.body // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action' })
    }

    const invitation = TeamInvitation.findById(invitationId)
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' })
    }

    if (invitation.inviteeId !== req.user.uid) {
      return res.status(403).json({ message: 'Not your invitation' })
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({ message: 'Invitation already responded' })
    }

    if (action === 'reject') {
      TeamInvitation.update(invitationId, { status: 'rejected' })
      return res.json({ message: 'Invitation rejected' })
    }

    // Accept invitation
    const team = Team.findById(invitation.teamId)
    if (!team) {
      return res.status(404).json({ message: 'Team not found' })
    }

    const tournament = Tournament.findById(team.tournamentId)
    const mode = tournament.season || '1v1'
    const maxTeamSize = parseInt(mode.split('v')[0])
    const currentTeamSize = 1 + team.members.length

    if (currentTeamSize >= maxTeamSize) {
      return res.status(400).json({ message: 'Team is full' })
    }

    // Add user to team
    const members = team.members || []
    if (!members.includes(req.user.uid)) {
      members.push(req.user.uid)
      Team.update(team.id, { members })
    }

    TeamInvitation.update(invitationId, { status: 'accepted' })

    res.json({ message: 'Invitation accepted', team: Team.findById(team.id) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete team (only captain can delete)
router.delete('/:teamId', verifyToken, async (req, res) => {
  try {
    const { teamId } = req.params
    const team = Team.findById(teamId)
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' })
    }

    if (team.captainId !== req.user.uid.toString() && team.captainId !== parseInt(req.user.uid)) {
      return res.status(403).json({ message: 'Only team captain can delete the team' })
    }

    // Delete team logo if exists
    if (team.logoUrl) {
      const logoPath = path.join(__dirname, '..', '..', team.logoUrl)
      if (fs.existsSync(logoPath)) {
        fs.unlinkSync(logoPath)
      }
    }

    // Remove team from tournament players
    const tournament = Tournament.findById(team.tournamentId)
    if (tournament) {
      const players = tournament.players || []
      const updatedPlayers = players.filter(p => p !== team.id.toString())
      Tournament.update(team.tournamentId, { players: updatedPlayers })
    }

    // Delete all team invitations
    const invitations = TeamInvitation.findByTeam(teamId)
    invitations.forEach(inv => TeamInvitation.delete(inv.id))

    Team.delete(teamId)
    res.json({ message: 'Team deleted successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router

