const express = require('express')
const db = require('../db')
const { isAuthenticated } = require('../middleware/auth')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(db.getTable('testimonials'))
})

router.post('/', isAuthenticated, (req, res) => {
  const { name, text, rating } = req.body
  if (!name || !text) return res.status(400).json({ error: 'Nama dan teks wajib diisi' })
  const item = db.insert('testimonials', { name, text, rating: rating || 5 })
  res.status(201).json(item)
})

router.put('/:id', isAuthenticated, (req, res) => {
  const { name, text, rating } = req.body
  const updated = db.update('testimonials', Number(req.params.id), { name, text, rating })
  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

router.delete('/:id', isAuthenticated, (req, res) => {
  const ok = db.remove('testimonials', Number(req.params.id))
  if (!ok) return res.status(404).json({ error: 'Not found' })
  res.json({ success: true })
})

module.exports = router
