const express = require('express')
const db = require('../db')
const { isAuthenticated } = require('../middleware/auth')

const router = express.Router()

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

router.get('/', (req, res) => {
  let blogs = db.getTable('blogs')

  if (req.query.published === 'true') {
    blogs = blogs.filter(b => b.published)
  } else if (req.query.published === 'false') {
    blogs = blogs.filter(b => !b.published)
  }

  blogs.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
  res.json(blogs)
})

router.get('/:slug', (req, res) => {
  const blog = db.getTable('blogs').find(b => b.slug === req.params.slug)
  if (!blog) return res.status(404).json({ error: 'Blog not found' })
  res.json(blog)
})

router.post('/', isAuthenticated, (req, res) => {
  const { title, content, excerpt, image, author, tags, published } = req.body
  if (!title) return res.status(400).json({ error: 'Judul wajib diisi' })

  let slug = slugify(title)
  const blogs = db.getTable('blogs')
  let counter = 1
  while (blogs.find(b => b.slug === slug)) {
    slug = slugify(title) + '-' + counter++
  }

  const item = db.insert('blogs', {
    title,
    slug,
    content: content || '',
    excerpt: excerpt || '',
    image: image || '',
    author: author || '',
    tags: tags || [],
    published: published !== false,
    date: new Date().toISOString().split('T')[0]
  })
  res.status(201).json(item)
})

router.put('/:id', isAuthenticated, (req, res) => {
  const { title, content, excerpt, image, author, tags, published } = req.body
  const updates = {}
  if (title !== undefined) updates.title = title
  if (content !== undefined) updates.content = content
  if (excerpt !== undefined) updates.excerpt = excerpt
  if (image !== undefined) updates.image = image
  if (author !== undefined) updates.author = author
  if (tags !== undefined) updates.tags = tags
  if (published !== undefined) updates.published = published
  if (title) updates.slug = slugify(title)

  const updated = db.update('blogs', Number(req.params.id), updates)
  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

router.delete('/:id', isAuthenticated, (req, res) => {
  const ok = db.remove('blogs', Number(req.params.id))
  if (!ok) return res.status(404).json({ error: 'Not found' })
  res.json({ success: true })
})

module.exports = router
