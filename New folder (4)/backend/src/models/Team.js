const db = require('../database')

class Team {
  static create(data) {
    const stmt = db.prepare(`
      INSERT INTO teams (tournamentId, name, logoUrl, captainId, members)
      VALUES (?, ?, ?, ?, ?)
    `)
    
    const members = JSON.stringify(data.members || [])
    
    const result = stmt.run(
      parseInt(data.tournamentId),
      data.name,
      data.logoUrl || null,
      parseInt(data.captainId),
      members
    )
    
    return Team.findById(result.lastInsertRowid)
  }

  static findById(id) {
    if (!id) return null
    const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(parseInt(id))
    return team ? Team.parse(team) : null
  }

  static findByTournament(tournamentId) {
    const teams = db.prepare('SELECT * FROM teams WHERE tournamentId = ?').all(parseInt(tournamentId))
    return teams.map(t => Team.parse(t))
  }

  static findByCaptain(captainId) {
    const teams = db.prepare('SELECT * FROM teams WHERE captainId = ?').all(parseInt(captainId))
    return teams.map(t => Team.parse(t))
  }

  static parse(team) {
    if (!team) return null
    return {
      _id: team.id.toString(),
      id: team.id.toString(),
      tournamentId: team.tournamentId.toString(),
      name: team.name,
      logoUrl: team.logoUrl,
      captainId: team.captainId.toString(),
      members: JSON.parse(team.members || '[]'),
      createdAt: team.createdAt
    }
  }

  static update(id, data) {
    const updates = []
    const values = []
    
    if (data.name !== undefined) {
      updates.push('name = ?')
      values.push(data.name)
    }
    if (data.logoUrl !== undefined) {
      updates.push('logoUrl = ?')
      values.push(data.logoUrl)
    }
    if (data.members !== undefined) {
      updates.push('members = ?')
      values.push(JSON.stringify(data.members))
    }
    
    if (updates.length === 0) return Team.findById(id)
    
    updates.push('updatedAt = datetime("now")')
    values.push(parseInt(id))
    
    db.prepare(`UPDATE teams SET ${updates.join(', ')} WHERE id = ?`).run(...values)
    return Team.findById(id)
  }

  static delete(id) {
    db.prepare('DELETE FROM teams WHERE id = ?').run(parseInt(id))
    return true
  }
}

module.exports = Team

