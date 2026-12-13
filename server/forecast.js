// Summarize readings by the city's local date.
function buildDailyForecast(periods, offsetSeconds) {
  const groups = {};
  const offsetMs = offsetSeconds * 1000;

  // Find today's date in the searched city.
  const today = new Date(Date.now() + offsetMs)
    .toISOString()
    .slice(0, 10);

  // Put each reading into its local date's group.
  for (const period of periods) {
    const date = new Date(period.dt * 1000 + offsetMs)
      .toISOString()
      .slice(0, 10);

    // Skip dates before today.
    if (date < today) continue;

    if (!groups[date]) {
      groups[date] = [];
    }

    groups[date].push(period);
  }

  // Select the first five available dates.
  const dates = Object.keys(groups).sort().slice(0, 5);

  // Create one summary for each date.
  return dates.map((date) => {
    const readings = groups[date];
    const temperatures = readings.map((item) => item.main.temp);
    const middle = readings[Math.floor(readings.length / 2)];
    const sampleTimeLocal = new Date(middle.dt * 1000 + offsetMs)
      .toISOString()
      .slice(11, 16);

    return {
      date,
      lowC: Math.min(...temperatures),
      highC: Math.max(...temperatures),
      description: middle.weather[0].description,
      icon: middle.weather[0].icon,
      sampleTimeLocal,
      isPartial: readings.length < 8
    };
  });
}

module.exports = buildDailyForecast;
