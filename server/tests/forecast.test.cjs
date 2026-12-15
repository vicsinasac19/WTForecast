const { test } = require('node:test');
const assert = require('node:assert/strict');
const buildDailyForecast = require('../forecast');

const reading = (iso, temp) => ({
  dt: Date.parse(iso) / 1000, main: { temp },
  weather: [{ description: 'overcast clouds', icon: '04d' }]
});

test('groups by city-local dates across midnight and year boundaries', () => {
  const result = buildDailyForecast([
    reading('2026-12-31T21:00:00Z', -4),
    reading('2027-01-01T00:00:00Z', 0)
  ], 19800, Date.parse('2026-12-31T20:00:00Z'));
  assert.equal(result.length, 1);
  assert.equal(result[0].date, '2027-01-01');
  assert.equal(result[0].lowC, -4);
  assert.equal(result[0].highC, 0);
  assert.equal(result[0].sampleTimeLocal, '05:30');
  assert.equal(result[0].isPartial, true);
});

test('sorts readings, excludes old dates, caps the result at five dates', () => {
  const readings = Array.from({ length: 8 }, (_, day) =>
    reading('2026-12-' + String(13 + day).padStart(2, '0') + 'T12:00:00Z', day));
  const result = buildDailyForecast(readings.reverse(), -18000, Date.parse('2026-12-14T12:00:00Z'));
  assert.deepEqual(result.map((day) => day.date), [
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'
  ]);
});

test('marks a complete day and ignores malformed readings without losing zero temperatures', () => {
  const readings = Array.from({ length: 8 }, (_, hour) =>
    reading('2026-12-14T' + String(hour * 3).padStart(2, '0') + ':00:00Z', hour - 3));
  const result = buildDailyForecast([...readings, {}, { dt: 1 }], 0, Date.parse('2026-12-14T00:00:00Z'));
  assert.equal(result[0].isPartial, false);
  assert.equal(result[0].lowC, -3);
  assert.equal(result[0].highC, 4);
  assert.equal(result[0].sampleTimeLocal, '12:00');
  assert.deepEqual(buildDailyForecast([], 0), []);
});
