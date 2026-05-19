const express = require('express')
const db = require('../db')
const { isAuthenticated } = require('../middleware/auth')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(db.getTable('hours'))
})

router.put('/', isAuthenticated, (req, res) => {
  const { hours } = req.body
  if (!Array.isArray(hours)) return res.status(400).json({ error: 'hours must be an array' })

  const existing = db.getTable('hours')
  const updated = hours.map((h, i) => {
    const existingItem = existing[i] || {}
    return { ...existingItem, ...h, id: existingItem.id || i + 1 }
  })

  const data = db.load()
  data.hours = updated
  db.save(data)

  res.json(updated)
})

router.put('/:id', isAuthenticated, (req, res) => {
  const { day, open, close } = req.body
  const updated = db.update('hours', Number(req.params.id), { day, open, close })
  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

module.exports = router
