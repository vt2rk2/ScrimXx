require('dotenv').config()
const db = require('../src/database')

// Get username from command line argument
const username = process.argv[2]

if (!username) {
  console.error('Usage: node scripts/add-admin.js <username>')
  process.exit(1)
}

try {
  // Find user by username
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  
  if (!user) {
    console.error(`User "${username}" not found`)
    process.exit(1)
  }

  if (user.role === 'admin') {
    console.log(`User "${username}" is already an admin`)
    process.exit(0)
  }

  // Update user role to admin
  const now = new Date().toISOString()
  db.prepare('UPDATE users SET role = ?, updatedAt = ? WHERE id = ?').run('admin', now, user.id)
  
  console.log(`✅ Successfully added "${username}" (${user.email}) as admin`)
  process.exit(0)
} catch (err) {
  console.error('Error:', err.message)
  process.exit(1)
}

