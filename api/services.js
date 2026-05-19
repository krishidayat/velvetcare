const express = require('express')
const db = require('../db')
const { isAuthenticated } = require('../middleware/auth')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(db.getTable('services'))
})

router.post('/', isAuthenticated, (req, res) => {
  const { icon, title, description } = req.body
  if (!title) return res.status(400).json({ error: 'Title wajib diisi' })
  const item = db.insert('services', { icon: icon || 'heart-pulse', title, description: description || '' })
  res.status(201).json(item)
})

router.put('/:id', isAuthenticated, (req, res) => {
  const { icon, title, description } = req.body
  const updated = db.update('services', Number(req.params.id), { icon, title, description })
  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

router.delete('/:id', isAuthenticated, (req, res) => {
  const ok = db.remove('services', Number(req.params.id))
  if (!ok) return res.status(404).json({ error: 'Not found' })
  res.json({ success: true })
})

module.exports = router
