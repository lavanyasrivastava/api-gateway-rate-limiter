const express = require('express')
const app = express()

app.get('/posts', (req, res) => {
  res.json({ service: 'post-service', posts: ['Post 1', 'Post 2'] })
})

app.listen(4002, () => {
  console.log('Post service running on port 4002')
})