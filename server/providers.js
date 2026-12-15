// Give every API failure the same status/message shape.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Keep provider timeouts and untrusted responses out of our route handlers.
async function fetchJson(url, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(url, {
      signal: AbortSignal.timeout(10000),
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('Provider request failed');
    return await response.json();
  } catch {
    throw new HttpError(502, 'The data provider is unavailable. Please try again.');
  }
}

// Limit both the age and the number of cached searches.
function createCache(ttlMs, maxEntries = 100, now = Date.now) {
  const entries = new Map();
  return {
    get(key) {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (now() >= entry.expiresAt) {
        entries.delete(key);
        return undefined;
      }
      return entry.value;
    },
    set(key, value) {
      entries.delete(key);
      if (entries.size >= maxEntries) entries.delete(entries.keys().next().value);
      entries.set(key, { value, expiresAt: now() + ttlMs });
    }
  };
}

module.exports = { HttpError, fetchJson, createCache };
