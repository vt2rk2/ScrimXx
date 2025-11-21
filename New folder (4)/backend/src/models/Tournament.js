const db = require('../database')

class Tournament {
  static create(data) {
    const stmt = db.prepare(`
      INSERT INTO tournaments (title, game, gameCode, prize, prizeCurrency, date, endDate, description, imageUrl, allowAll, minRank, season, maxPlayers, status, createdBy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    const result = stmt.run(
      data.title,
      data.game,
      data.gameCode || null,
      data.prize,
      data.prizeCurrency || 'SAR',
      data.date,
      data.endDate || null,
      data.description || null,
      data.imageUrl || null,
      data.allowAll ? 1 : 0,
      data.minRank || null,
      data.season || null,
      data.maxPlayers || null,
      data.status || 'upcoming',
      data.createdBy || null
    )
    
    return Tournament.findById(result.lastInsertRowid)
  }

  static findById(id) {
    if (!id) return null
    const tournament = db.prepare('SELECT * FROM tournaments WHERE id = ?').get(parseInt(id))
    return tournament ? Tournament.parse(tournament) : null
  }

  static find(query = {}) {
    let sql = 'SELECT * FROM tournaments WHERE 1=1'
    const values = []
    
    if (query.status) {
      sql += ' AND status = ?'
      values.push(query.status)
    }
    if (query.createdBy) {
      sql += ' AND createdBy = ?'
      values.push(query.createdBy)
    }
    
    sql += ' ORDER BY createdAt DESC'
    
    const tournaments = db.prepare(sql).all(...values)
    return tournaments.map(t => Tournament.parse(t))
  }

  static parse(tournament) {
    if (!tournament) return null
    return {
      _id: tournament.id.toString(),
      id: tournament.id.toString(),
      title: tournament.title,
      game: tournament.game,
      gameCode: tournament.gameCode,
      prize: tournament.prize,
      prizeCurrency: tournament.prizeCurrency,
      date: tournament.date,
      endDate: tournament.endDate,
      description: tournament.description,
      imageUrl: tournament.imageUrl,
      allowAll: tournament.allowAll === 1,
      minRank: tournament.minRank,
      season: tournament.season,
      players: JSON.parse(tournament.players || '[]'),
      maxPlayers: tournament.maxPlayers,
      status: tournament.status,
      createdBy: tournament.createdBy ? tournament.createdBy.toString() : null,
      createdAt: tournament.createdAt,
      updatedAt: tournament.updatedAt
    }
  }

  static update(id, data) {
    const updates = []
    const values = []
    
    if (data.title !== undefined) {
      updates.push('title = ?')
      values.push(data.title)
    }
    if (data.game !== undefined) {
      updates.push('game = ?')
      values.push(data.game)
    }
    if (data.gameCode !== undefined) {
      updates.push('gameCode = ?')
      values.push(data.gameCode)
    }
    if (data.prize !== undefined) {
      updates.push('prize = ?')
      values.push(data.prize)
    }
    if (data.prizeCurrency !== undefined) {
      updates.push('prizeCurrency = ?')
      values.push(data.prizeCurrency)
    }
    if (data.date !== undefined) {
      updates.push('date = ?')
      values.push(data.date)
    }
    if (data.endDate !== undefined) {
      updates.push('endDate = ?')
      values.push(data.endDate)
    }
    if (data.description !== undefined) {
      updates.push('description = ?')
      values.push(data.description)
    }
    if (data.imageUrl !== undefined) {
      updates.push('imageUrl = ?')
      values.push(data.imageUrl)
    }
    if (data.allowAll !== undefined) {
      updates.push('allowAll = ?')
      values.push(data.allowAll ? 1 : 0)
    }
    if (data.minRank !== undefined) {
      updates.push('minRank = ?')
      values.push(data.minRank)
    }
    if (data.season !== undefined) {
      updates.push('season = ?')
      values.push(data.season)
    }
    if (data.maxPlayers !== undefined) {
      updates.push('maxPlayers = ?')
      values.push(data.maxPlayers)
    }
    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }
    if (data.players !== undefined) {
      updates.push('players = ?')
      values.push(JSON.stringify(data.players))
    }
    
    if (updates.length === 0) return Tournament.findById(id)
    
    updates.push('updatedAt = datetime("now")')
    values.push(id)
    
    db.prepare(`UPDATE tournaments SET ${updates.join(', ')} WHERE id = ?`).run(...values)
    return Tournament.findById(id)
  }

  static delete(id) {
    db.prepare('DELETE FROM tournaments WHERE id = ?').run(id)
    return true
  }
}

module.exports = Tournament
