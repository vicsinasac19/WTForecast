const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHistoryService, validateDate } = require('../history');
const { createCache } = require('../providers');

test('accepts leap days and rejects invalid or ambiguous calendar dates', () => {
  assert.equal(validateDate('2024-02-29'), '2024-02-29');
  for (const date of ['2026-02-29', '2026-04-31', '2026-13-01', '', ['2026-12-14'], '12/14/2026']) {
    assert.throws(() => validateDate(date), { status: 400 });
  }
});

test('returns plain-text events, safe attribution, and cached results for the same month/day', async () => {
  let calls = 0;
  const fetchImpl = async (url) => {
    calls += 1;
    assert.equal(url, 'https://history.muffinlabs.com/date/12/14');
    return { ok: true, json: async () => ({ data: { Events: [
      { year: '1911', text: 'A historical event.', html: '<script>untrusted</script>' },
      { year: '42 BC', text: 'An earlier event.' }, { html: 'missing text' }
    ] } }) };
  };
  const get = createHistoryService({ fetchImpl });
  const result = await get('2026-12-14');
  assert.equal(result.events.length, 2);
  assert.equal(Object.hasOwn(result.events[0], 'html'), false);
  assert.equal(result.source.url, 'https://en.wikipedia.org/wiki/December_14');
  assert.equal(result.source.license, 'CC BY-SA 3.0');
  assert.equal((await get('2027-12-14')).date, '2027-12-14');
  assert.equal(calls, 1);
});

test('history failure stays an independent API error', async () => {
  const get = createHistoryService({ fetchImpl: async () => ({ ok: true, json: async () => ({}) }) });
  await assert.rejects(() => get('2026-12-14'), { status: 502 });
});

test('cache expires and evicts older entries to bound memory', () => {
  let time = 0;
  const cache = createCache(100, 2, () => time);
  cache.set('a', 1); cache.set('b', 2); cache.set('c', 3);
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.get('b'), 2);
  time = 101;
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('c'), undefined);
});
