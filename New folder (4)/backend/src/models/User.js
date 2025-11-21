const db = require('../database')

class User {
  static create(data) {
    const stmt = db.prepare(`
      INSERT INTO users (email, passwordHash, username, phone, discordId, discordTag, emailVerified, role, devices, bans)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    const devices = JSON.stringify(data.devices || [])
    const bans = JSON.stringify(data.bans || { emailBanned: false, ipBanned: false, hwidBanned: false, deviceTokens: [] })
    
    const result = stmt.run(
      data.email,
      data.passwordHash,
      data.username,
      data.phone || null,
      data.discordId || null,
      data.discordTag || null,
      data.emailVerified ? 1 : 0,
      data.role || 'user',
      devices,
      bans
    )
    
    return User.findById(result.lastInsertRowid)
  }

  static findById(id) {
    if (!id) return null
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(parseInt(id))
    if (!user) return null
    return User.parse(user)
  }

  static findOne(query) {
    let sql = 'SELECT * FROM users WHERE '
    const conditions = []
    const values = []
    
    if (query.email) {
      conditions.push('email = ?')
      values.push(query.email)
    }
    if (query.username) {
      conditions.push('username = ?')
      values.push(query.username)
    }
    if (query.id) {
      conditions.push('id = ?')
      values.push(query.id)
    }
    
    if (conditions.length === 0) return null
    
    sql += conditions.join(' AND ')
    const user = db.prepare(sql).get(...values)
    return user ? User.parse(user) : null
  }

  static parse(user) {
    if (!user) return null
    return {
      _id: user.id.toString(),
      id: user.id.toString(),
      email: user.email,
      passwordHash: user.passwordHash,
      username: user.username,
      phone: user.phone,
      discordId: user.discordId,
      discordTag: user.discordTag,
      emailVerified: user.emailVerified === 1,
      role: user.role,
      devices: JSON.parse(user.devices || '[]'),
      bans: JSON.parse(user.bans || '{"emailBanned":false,"ipBanned":false,"hwidBanned":false,"deviceTokens":[]}'),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  }

  static update(id, data) {
    const updates = []
    const values = []
    
    if (data.email !== undefined) {
      updates.push('email = ?')
      values.push(data.email)
    }
    if (data.passwordHash !== undefined) {
      updates.push('passwordHash = ?')
      values.push(data.passwordHash)
    }
    if (data.username !== undefined) {
      updates.push('username = ?')
      values.push(data.username)
    }
    if (data.phone !== undefined) {
      updates.push('phone = ?')
      values.push(data.phone)
    }
    if (data.role !== undefined) {
      updates.push('role = ?')
      values.push(data.role)
    }
    if (data.devices !== undefined) {
      updates.push('devices = ?')
      values.push(JSON.stringify(data.devices))
    }
    if (data.bans !== undefined) {
      updates.push('bans = ?')
      values.push(JSON.stringify(data.bans))
    }
    
    if (updates.length === 0) return User.findById(id)
    
    updates.push('updatedAt = datetime("now")')
    values.push(id)
    
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values)
    return User.findById(id)
  }

  save() {
    return User.update(this.id || this._id, this)
  }
}

module.exports = User
