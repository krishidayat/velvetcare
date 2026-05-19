const bcrypt = require('bcryptjs')
const db = require('./db')

const data = db.load()

const hashedPassword = bcrypt.hashSync('admin123', 10)

data.admin = [{ username: 'admin', password: hashedPassword, name: 'Admin Velvet Care' }]

db.save(data)

console.log('✅ Seed data berhasil!')
console.log('   Username: admin')
console.log('   Password: admin123')
