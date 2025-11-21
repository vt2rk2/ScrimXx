const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = path.join(dataDir, 'scrimx.db')
const db = new Database(dbPath)

// Enable foreign keys
db.pragma('foreign_keys = ON')

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT,
    username TEXT NOT NULL,
    phone TEXT,
    discordId TEXT,
    discordTag TEXT,
    emailVerified INTEGER DEFAULT 1,
    role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
    devices TEXT DEFAULT '[]',
    bans TEXT DEFAULT '{"emailBanned":false,"ipBanned":false,"hwidBanned":false,"deviceTokens":[]}',
    createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tournaments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    game TEXT NOT NULL,
    gameCode TEXT,
    prize REAL NOT NULL,
    prizeCurrency TEXT DEFAULT 'SAR',
    date TEXT NOT NULL,
    endDate TEXT,
    description TEXT,
    imageUrl TEXT,
    allowAll INTEGER DEFAULT 1,
    minRank TEXT,
    season TEXT,
    players TEXT DEFAULT '[]',
    maxPlayers INTEGER,
    status TEXT DEFAULT 'upcoming' CHECK(status IN ('upcoming', 'live', 'ended')),
    createdBy INTEGER,
    createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (createdBy) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tournamentId INTEGER NOT NULL,
    name TEXT NOT NULL,
    logoUrl TEXT,
    captainId INTEGER NOT NULL,
    members TEXT DEFAULT '[]',
    createdAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (tournamentId) REFERENCES tournaments(id),
    FOREIGN KEY (captainId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS team_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teamId INTEGER NOT NULL,
    inviterId INTEGER NOT NULL,
    inviteeId INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
    createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (teamId) REFERENCES teams(id),
    FOREIGN KEY (inviterId) REFERENCES users(id),
    FOREIGN KEY (inviteeId) REFERENCES users(id)
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
  CREATE INDEX IF NOT EXISTS idx_tournaments_createdBy ON tournaments(createdBy);
  CREATE INDEX IF NOT EXISTS idx_teams_tournamentId ON teams(tournamentId);
  CREATE INDEX IF NOT EXISTS idx_team_invitations_teamId ON team_invitations(teamId);
  CREATE INDEX IF NOT EXISTS idx_team_invitations_inviteeId ON team_invitations(inviteeId);
`)

module.exports = db

