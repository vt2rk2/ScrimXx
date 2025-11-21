const db = require('../database')

class TeamInvitation {
  static create(data) {
    const stmt = db.prepare(`
      INSERT INTO team_invitations (teamId, inviterId, inviteeId, status)
      VALUES (?, ?, ?, ?)
    `)
    
    const result = stmt.run(
      parseInt(data.teamId),
      parseInt(data.inviterId),
      parseInt(data.inviteeId),
      data.status || 'pending'
    )
    
    return TeamInvitation.findById(result.lastInsertRowid)
  }

  static findById(id) {
    if (!id) return null
    const invitation = db.prepare('SELECT * FROM team_invitations WHERE id = ?').get(parseInt(id))
    return invitation ? TeamInvitation.parse(invitation) : null
  }

  static findByInvitee(inviteeId) {
    const invitations = db.prepare(`
      SELECT * FROM team_invitations 
      WHERE inviteeId = ? AND status = 'pending'
      ORDER BY createdAt DESC
    `).all(parseInt(inviteeId))
    return invitations.map(i => TeamInvitation.parse(i))
  }

  static findByTeam(teamId) {
    const invitations = db.prepare('SELECT * FROM team_invitations WHERE teamId = ?').all(parseInt(teamId))
    return invitations.map(i => TeamInvitation.parse(i))
  }

  static parse(invitation) {
    if (!invitation) return null
    return {
      _id: invitation.id.toString(),
      id: invitation.id.toString(),
      teamId: invitation.teamId.toString(),
      inviterId: invitation.inviterId.toString(),
      inviteeId: invitation.inviteeId.toString(),
      status: invitation.status,
      createdAt: invitation.createdAt,
      updatedAt: invitation.updatedAt
    }
  }

  static update(id, data) {
    const updates = []
    const values = []
    
    if (data.status !== undefined) {
      updates.push('status = ?')
      values.push(data.status)
    }
    
    if (updates.length === 0) return TeamInvitation.findById(id)
    
    updates.push('updatedAt = datetime("now")')
    values.push(parseInt(id))
    
    db.prepare(`UPDATE team_invitations SET ${updates.join(', ')} WHERE id = ?`).run(...values)
    return TeamInvitation.findById(id)
  }

  static delete(id) {
    db.prepare('DELETE FROM team_invitations WHERE id = ?').run(parseInt(id))
    return true
  }
}

module.exports = TeamInvitation

