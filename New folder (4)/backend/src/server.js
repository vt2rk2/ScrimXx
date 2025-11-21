require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const http = require('http')
const { Server } = require('socket.io')

// Initialize database
require('./database')

const authRoutes = require('./routes/auth')
const moderationRoutes = require('./routes/moderation')
const tournamentRoutes = require('./routes/tournaments')
const adminRoutes = require('./routes/admin')
const teamRoutes = require('./routes/teams')
const path = require('path')

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*'
  }
})

app.use(helmet())
app.use(cors())
app.use(express.json())

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.use('/api/auth', authRoutes)
app.use('/api/moderation', moderationRoutes)
app.use('/api/tournaments', tournamentRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/teams', teamRoutes)

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

// simple socket.io DM mock
io.on('connection', socket => {
  console.log('client connected', socket.id)

  socket.on('dm', payload => {
    // in real world, validate & route to correct user
    socket.broadcast.emit('dm', payload)
  })

  socket.on('disconnect', () => {
    console.log('client disconnected', socket.id)
  })
})

const PORT = process.env.PORT || 4000

    server.listen(PORT, () => {
      console.log('ScrimX backend running on port', PORT)
  console.log('SQLite database initialized')
  })
