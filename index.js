const express = require('express')
const app = express()
const { slidingWindowRateLimit } = require('./rate-limiter')

// This is middleware — runs on EVERY request before your routes
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next() // pass control to the next handler
})

app.use(async (req, res, next) => {
  // Using IP as a stand-in for client identity for now — JWT user ID comes later
  const clientId = req.ip

  const allowed = await slidingWindowRateLimit(clientId)

  if (!allowed) {
    return res.status(429).json({ error: 'Too many requests, slow down' })
  }

  next()
})

// Route: anything starting with /users → forward to user service
app.use('/users', async (req, res) => {
  try {
    const response = await fetch(`http://localhost:4001${req.originalUrl}`)
    const data = await response.json()
    res.json(data)
  } catch (err) {
    res.status(502).json({ error: 'User service unavailable' })
  }
})

// Route: anything starting with /posts → forward to post service
app.use('/posts', async (req, res) => {
  try {
    const response = await fetch(`http://localhost:4002${req.originalUrl}`)
    const data = await response.json()
    res.json(data)
  } catch (err) {
    res.status(502).json({ error: 'Post service unavailable' })
  }
})

app.listen(3000, () => {
  console.log('Gateway running on port 3000')
})