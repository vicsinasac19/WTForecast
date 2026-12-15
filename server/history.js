const { HttpError, fetchJson, createCache } = require('./providers');

// Accept a calendar date, including leap days, without silently rolling it over.
function validateDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, 'Please supply a date in YYYY-MM-DD format.');
  }
  const parsed = new Date(value + 'T12:00:00Z');
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, 'Please supply a valid calendar date.');
  }
  return value;
}

function createHistoryService({ fetchImpl = fetch, now = Date.now } = {}) {
  const cache = createCache(24 * 60 * 60 * 1000, 32, now);

  return async function getHistory(input = new Date(now()).toISOString().slice(0, 10)) {
    const date = validateDate(input);
    const month = Number(date.slice(5, 7));
    const day = Number(date.slice(8, 10));
    const cacheKey = month + '/' + day;
    let events = cache.get(cacheKey);

    if (!events) {
      const data = await fetchJson('https://history.muffinlabs.com/date/' + cacheKey, fetchImpl);
      if (!Array.isArray(data?.data?.Events)) {
        throw new HttpError(502, 'History is unavailable right now.');
      }
      // Display plain text only; provider HTML never reaches the interface.
      events = data.data.Events
        .filter((event) => typeof event?.text === 'string' && event.text.trim()
          && (typeof event.year === 'string' || typeof event.year === 'number'))
        .map((event) => ({ year: String(event.year), text: event.text.trim() }));
      if (!events.length) throw new HttpError(502, 'No history events are available for this date.');
      // Offer a small selection spanning the available timeline.
      const count = Math.min(6, events.length);
      events = Array.from({ length: count }, (_, index) =>
        events[Math.floor(index * events.length / count)]);
      cache.set(cacheKey, events);
    }

    const monthName = new Date(date + 'T12:00:00Z')
      .toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
    return {
      date,
      events,
      source: {
        title: 'Muffin Labs / Wikipedia',
        url: 'https://en.wikipedia.org/wiki/' + monthName + '_' + day,
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/'
      }
    };
  };
}

module.exports = { createHistoryService, validateDate };
