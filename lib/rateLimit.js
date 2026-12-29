// Lightweight sliding-window rate limiter per IP for MVP protection.
// On serverless platforms this protects warm instances without requiring a database.
const WINDOW_MS = 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 15

const buckets = new Map()

export function checkRateLimit(identifier = 'unknown') {
  const now = Date.now()
  const cutoff = now - WINDOW_MS
  const existing = buckets.get(identifier) || []
  const recent = existing.filter((timestamp) => timestamp > cutoff)

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0]
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000))
    buckets.set(identifier, recent)
    return { allowed: false, retryAfterSeconds }
  }

  recent.push(now)
  buckets.set(identifier, recent)

  // Periodic cleanup to avoid unbounded map growth
  if (buckets.size > 1000) {
    for (const [key, list] of buckets.entries()) {
      const pruned = list.filter((ts) => ts > cutoff)
      if (pruned.length === 0) buckets.delete(key)
      else buckets.set(key, pruned)
    }
  }

  return { allowed: true, retryAfterSeconds: 0 }
}
