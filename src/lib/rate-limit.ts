interface BucketEntry {
  timestamps: number[];
}

const ipBuckets = new Map<string, BucketEntry>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * In-memory sliding-window rate limiter per client IP.
 */
export function checkRateLimit(
  clientKey: string,
  maxRequests = 12,
  windowMs = 60_000,
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const entry = ipBuckets.get(clientKey) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    ipBuckets.set(clientKey, entry);
    return { allowed: false, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  ipBuckets.set(clientKey, entry);
  return { allowed: true, retryAfterSeconds: 0 };
}
