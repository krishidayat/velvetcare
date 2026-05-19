const express = require('express')
const bcrypt = require('bcryptjs')
const db = require('../db')

const router = express.Router()

router.post('/login', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password harus diisi' })
  }

  const admin = db.getAdmin(username)
  if (!admin) {
    return res.status(401).json({ error: 'Username atau password salah' })
  }

  const valid = bcrypt.compareSync(password, admin.password)
  if (!valid) {
    return res.status(401).json({ error: 'Username atau password salah' })
  }

  req.session.admin = { username: admin.username, name: admin.name }
  res.json({ success: true, admin: { username: admin.username, name: admin.name } })
})

router.post('/logout', (req, res) => {
  req.session.destroy()
  res.json({ success: true })
})

router.get('/me', (req, res) => {
  if (req.session && req.session.admin) {
    return res.json({ admin: req.session.admin })
  }
  res.status(401).json({ error: 'Not logged in' })
})

router.put('/password', require('../middleware/auth').isAuthenticated, (req, res) => {
  const { currentPassword, newPassword } = req.body
  const admin = db.getAdmin(req.session.admin.username)

  if (!bcrypt.compareSync(currentPassword, admin.password)) {
    return res.status(400).json({ error: 'Password saat ini salah' })
  }

  const hashed = bcrypt.hashSync(newPassword, 10)
  db.updateAdmin(req.session.admin.username, { password: hashed })
  res.json({ success: true, message: 'Password berhasil diubah' })
})

module.exports = router
