/**
 * Free, best-effort spam and rate limits. Used only inside server functions.
 */

/** A person cannot read and fill the form faster than this. */
export const MIN_FILL_TIME_MS = 3_000;

const MAX_TRACKED_CLIENTS = 5_000;

/**
 * Makes a check that records one attempt for a client and reports whether it is over the limit.
 *
 * shortcut: in-memory and per serverless instance, so limits reset on cold starts and are not
 * shared between instances. Upgrade to a shared store (e.g. a MongoDB collection or KV) if abuse appears.
 */
export function createRateLimit(maxPerWindow: number, windowMs: number) {
  const recentByClient = new Map<string, number[]>();
  return (clientKey: string, now = Date.now()): boolean => {
    const recent = (recentByClient.get(clientKey) ?? []).filter((time) => now - time < windowMs);
    if (recent.length >= maxPerWindow) {
      recentByClient.set(clientKey, recent);
      return true;
    }
    recent.push(now);
    recentByClient.set(clientKey, recent);

    // Keep memory bounded: drop the oldest client when the map grows too large.
    if (recentByClient.size > MAX_TRACKED_CLIENTS) {
      const oldest = recentByClient.keys().next().value;
      if (oldest !== undefined) recentByClient.delete(oldest);
    }
    return false;
  };
}

/** The application form: 5 attempts per client in 10 minutes. */
export const isRateLimited = createRateLimit(5, 10 * 60 * 1_000);
