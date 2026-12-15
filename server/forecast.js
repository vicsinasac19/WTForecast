// Group the available three-hour readings by the searched city's date.
function buildDailyForecast(periods, offsetSeconds, nowMs = Date.now()) {
  const offsetMs = (Number.isFinite(offsetSeconds) ? offsetSeconds : 0) * 1000;
  const today = new Date(nowMs + offsetMs).toISOString().slice(0, 10);
  const groups = new Map();

  // Sorting also makes the representative condition independent of input order.
  const validReadings = (Array.isArray(periods) ? periods : [])
    .filter((item) => Number.isFinite(item?.dt)
      && Number.isFinite(item?.main?.temp)
      && typeof item?.weather?.[0]?.description === 'string'
      && typeof item?.weather?.[0]?.icon === 'string')
    .sort((a, b) => a.dt - b.dt);

  for (const period of validReadings) {
    const date = new Date(period.dt * 1000 + offsetMs).toISOString().slice(0, 10);
    if (date < today) continue;
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(period);
  }

  return [...groups.keys()].sort().slice(0, 5).map((date) => {
    const readings = groups.get(date);
    const temperatures = readings.map((item) => item.main.temp);
    const middle = readings[Math.floor(readings.length / 2)];
    return {
      date,
      lowC: Math.min(...temperatures),
      highC: Math.max(...temperatures),
      description: middle.weather[0].description,
      icon: middle.weather[0].icon,
      sampleTimeLocal: new Date(middle.dt * 1000 + offsetMs)
        .toISOString().slice(11, 16),
      isPartial: readings.length < 8
    };
  });
}

module.exports = buildDailyForecast;
