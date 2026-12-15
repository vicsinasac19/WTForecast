const { test } = require('node:test');
const assert = require('node:assert/strict');
const createWeatherService = require('../weather');

const now = Date.parse('2026-12-14T12:00:00Z');
const forecast = { city: { timezone: -18000 }, list: [
  { dt: now / 1000, main: { temp: 0 }, weather: [{ description: 'clear sky', icon: '01d' }] }
] };
function provider(overrides = {}) {
  const calls = [];
  const fetchImpl = async (input) => {
    const url = new URL(input);
    calls.push(url);
    let data = url.pathname.includes('/geo/') ? [{ name: 'Montreal', country: 'CA', lat: 45, lon: -73 }]
      : url.pathname.endsWith('/forecast') ? forecast
      : { main: { temp: 0, feels_like: -2, humidity: 0 }, wind: { speed: 2.5 },
        weather: [{ description: 'clear sky', icon: '01d' }] };
    if (overrides[url.pathname] !== undefined) data = overrides[url.pathname];
    return { ok: true, json: async () => data };
  };
  return { fetchImpl, calls };
}

test('normalizes metric weather, encodes city input, and keeps the key out of the response', async () => {
  const mock = provider();
  const result = await createWeatherService({ apiKey: 'test-only', fetchImpl: mock.fetchImpl, now: () => now })(' Montréal,CA ');
  assert.equal(result.city, 'Montreal');
  assert.equal(result.temperatureC, 0);
  assert.equal(result.humidityPercent, 0);
  assert.equal(result.windSpeedKmh, 9);
  assert.equal(result.forecast[0].date, '2026-12-14');
  assert.equal(mock.calls[0].searchParams.get('q'), 'Montréal,CA');
  assert.equal(mock.calls[1].searchParams.get('units'), 'metric');
  assert.equal(JSON.stringify(result).includes('test-only'), false);
});

test('validates empty, repeated, and oversized city inputs before making requests', async () => {
  let calls = 0;
  const get = createWeatherService({ apiKey: 'test-only', fetchImpl: () => { calls += 1; } });
  for (const input of ['', '  ', undefined, ['Toronto', 'Ottawa'], 'a'.repeat(121)]) {
    await assert.rejects(() => get(input), { status: 400 });
  }
  assert.equal(calls, 0);
});

test('reports missing configuration and an unknown city', async () => {
  await assert.rejects(() => createWeatherService()('Toronto'), { status: 503 });
  const mock = provider({ '/geo/1.0/direct': [] });
  await assert.rejects(() => createWeatherService({ apiKey: 'test-only', fetchImpl: mock.fetchImpl })('nowhere'),
    { status: 404 });
});

test('handles provider HTTP, network, and malformed JSON failures consistently', async () => {
  for (const fetchImpl of [
    async () => ({ ok: false }),
    async () => { throw new Error('network failed'); },
    async () => ({ ok: true, json: async () => { throw new SyntaxError('invalid JSON'); } }),
    provider({ '/data/2.5/weather': {} }).fetchImpl
  ]) {
    await assert.rejects(() => createWeatherService({ apiKey: 'test-only', fetchImpl, now: () => now })('Toronto'),
      { status: 502 });
  }
});

test('reuses a recent city search and refreshes after cache expiry', async () => {
  let time = now;
  const mock = provider();
  const get = createWeatherService({ apiKey: 'test-only', fetchImpl: mock.fetchImpl, now: () => time });
  await get('Montreal,CA');
  await get(' MONTREAL,CA ');
  assert.equal(mock.calls.length, 3);
  time += 600001;
  await get('Montreal,CA');
  assert.equal(mock.calls.length, 6);
});
