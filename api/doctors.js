const express = require('express')
const db = require('../db')
const { isAuthenticated } = require('../middleware/auth')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(db.getTable('doctors'))
})

router.post('/', isAuthenticated, (req, res) => {
  const { name, title } = req.body
  if (!name) return res.status(400).json({ error: 'Nama wajib diisi' })
  const item = db.insert('doctors', { name, title: title || '' })
  res.status(201).json(item)
})

router.put('/:id', isAuthenticated, (req, res) => {
  const { name, title } = req.body
  const updated = db.update('doctors', Number(req.params.id), { name, title })
  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

router.delete('/:id', isAuthenticated, (req, res) => {
  const ok = db.remove('doctors', Number(req.params.id))
  if (!ok) return res.status(404).json({ error: 'Not found' })
  res.json({ success: true })
})

module.exports = router
