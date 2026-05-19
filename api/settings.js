const express = require('express')
const db = require('../db')
const { isAuthenticated } = require('../middleware/auth')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(db.getSettings())
})

router.put('/', isAuthenticated, (req, res) => {
  const updated = db.updateSettings(req.body)
  res.json(updated)
})

module.exports = router
