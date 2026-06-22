const redis = require('./redis-client')

const WINDOW_SIZE_SECONDS = 60   // look at the last 60 seconds
const MAX_REQUESTS = 10          // allow max 10 requests per window

async function slidingWindowRateLimit(clientId) {
  const now = Date.now()
  const windowStart = now - WINDOW_SIZE_SECONDS * 1000
  const key = `rate-limit:${clientId}`

  // Remove timestamps older than our window
  await redis.zremrangebyscore(key, 0, windowStart)

  // Count how many requests are still in the window
  const requestCount = await redis.zcard(key)

  if (requestCount >= MAX_REQUESTS) {
    return false // over the limit, reject
  }

  // Record this request's timestamp
  await redis.zadd(key, now, `${now}`)

  // Set an expiry so the key cleans itself up if client goes idle
  await redis.expire(key, WINDOW_SIZE_SECONDS)

  return true // allowed
}

module.exports = { slidingWindowRateLimit }