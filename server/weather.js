const buildDailyForecast = require('./forecast');
const { HttpError, fetchJson, createCache } = require('./providers');

// This factory lets tests supply sample provider responses without a real key.
function createWeatherService({ apiKey, fetchImpl = fetch, now = Date.now } = {}) {
  const cache = createCache(10 * 60 * 1000, 100, now);

  return async function getWeather(input) {
    if (typeof input !== 'string' || !input.trim() || input.trim().length > 120) {
      throw new HttpError(400, 'Please enter a city name of 120 characters or fewer.');
    }
    if (!apiKey?.trim()) {
      throw new HttpError(503, 'The weather service is not configured yet.');
    }

    const city = input.trim();
    const cached = cache.get(city.toLowerCase());
    if (cached) return cached;

    const geoUrl = new URL('https://api.openweathermap.org/geo/1.0/direct');
    geoUrl.searchParams.set('q', city);
    geoUrl.searchParams.set('limit', '1');
    geoUrl.searchParams.set('appid', apiKey);
    const locations = await fetchJson(geoUrl, fetchImpl);
    if (!Array.isArray(locations)) throw new HttpError(502, 'Location data is unavailable.');
    if (!locations.length) {
      throw new HttpError(404, 'City not found. Try adding a country code, such as Montreal,CA.');
    }
    const location = locations[0];
    if (!Number.isFinite(location.lat) || !Number.isFinite(location.lon)
      || typeof location.name !== 'string' || typeof location.country !== 'string') {
      throw new HttpError(502, 'Location data is unavailable.');
    }

    // Current conditions and forecast can be fetched at the same time.
    const makeUrl = (type) => {
      const url = new URL('https://api.openweathermap.org/data/2.5/' + type);
      url.searchParams.set('lat', location.lat);
      url.searchParams.set('lon', location.lon);
      url.searchParams.set('units', 'metric');
      url.searchParams.set('appid', apiKey);
      return url;
    };
    const [current, forecast] = await Promise.all([
      fetchJson(makeUrl('weather'), fetchImpl),
      fetchJson(makeUrl('forecast'), fetchImpl)
    ]);
    const condition = current?.weather?.[0];
    const offset = forecast?.city?.timezone ?? current?.timezone;
    if (![current?.main?.temp, current?.main?.feels_like,
      current?.main?.humidity, current?.wind?.speed, offset].every(Number.isFinite)
      || typeof condition?.description !== 'string'
      || typeof condition?.icon !== 'string'
      || !Array.isArray(forecast?.list)) {
      throw new HttpError(502, 'Weather data is incomplete. Please try again.');
    }

    const result = {
      city: location.name,
      country: location.country,
      temperatureC: current.main.temp,
      feelsLikeC: current.main.feels_like,
      humidityPercent: current.main.humidity,
      windSpeedKmh: Math.round(current.wind.speed * 3.6),
      description: condition.description,
      icon: condition.icon,
      forecast: buildDailyForecast(forecast.list, offset, now()),
      timezoneOffsetSeconds: offset,
      fetchedAt: new Date(now()).toISOString()
    };
    cache.set(city.toLowerCase(), result);
    return result;
  };
}

module.exports = createWeatherService;
