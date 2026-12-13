// Load settings from the .env file.
require('dotenv').config();

// Check that the key is present without displaying it.
console.log(
  'OpenWeather key loaded:',
  Boolean(process.env.OPENWEATHER_API_KEY)
);

// Load Express.
const express = require('express');

// Load our forecast summarizing function.
const buildDailyForecast = require('./forecast');

// Create the Express application.
const app = express();

// Choose the port for our backend.
const PORT = process.env.PORT || 3000;

// Respond when someone requests /api/health.
app.get('/api/health', (req, res) => {
  res.json({
    message: 'WTForecast server is running'
  });
});
// Look up the city supplied in the ?city= query parameter.
app.get('/api/weather', async (req, res) => {
  // Read the city supplied after ?city= in the URL.
  const city = req.query.city;

  // Require a city name before contacting OpenWeather.
  if (typeof city !== 'string' || !city.trim()) {
    return res.status(400).json({
      message: 'Please enter a city name.'
    });
  }

  // Build the OpenWeather request.
  const url = new URL(
    'https://api.openweathermap.org/geo/1.0/direct'
  );

  url.searchParams.set('q', city.trim());
  url.searchParams.set('limit', '1');
  url.searchParams.set('appid', process.env.OPENWEATHER_API_KEY);

  try {
    // Request the data, allowing up to 10 seconds.
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

    // Read the JSON returned by OpenWeather.
    const data = await response.json();

    // Handle an unsuccessful OpenWeather response.
    if (!response.ok) {
      return res.status(502).json({
        message: 'OpenWeather request failed.',
        providerStatus: response.status
      });
    }

    // Stop if no matching city was found.
    if (data.length === 0) {
      return res.status(404).json({
        message: 'City not found.'
      });
    }

    // Select the first matching location.
    const location = data[0];

    // Build a weather request using its coordinates.
    const weatherUrl = new URL(
      'https://api.openweathermap.org/data/2.5/weather'
    );

    weatherUrl.searchParams.set('lat', location.lat);
    weatherUrl.searchParams.set('lon', location.lon);
    weatherUrl.searchParams.set('units', 'metric');
    weatherUrl.searchParams.set(
      'appid',
      process.env.OPENWEATHER_API_KEY
    );

    // Request and read the current weather.
    const weatherResponse = await fetch(weatherUrl, {
      signal: AbortSignal.timeout(10000)
    });
    const weatherData = await weatherResponse.json();

    // Handle an unsuccessful weather request.
    if (!weatherResponse.ok) {
      return res.status(502).json({
        message: 'Weather request failed.',
        providerStatus: weatherResponse.status
      });
    }

    // Build the five-day forecast request.
    const forecastUrl = new URL(
      'https://api.openweathermap.org/data/2.5/forecast'
    );

    forecastUrl.searchParams.set('lat', location.lat);
    forecastUrl.searchParams.set('lon', location.lon);
    forecastUrl.searchParams.set('units', 'metric');
    forecastUrl.searchParams.set(
      'appid',
      process.env.OPENWEATHER_API_KEY
    );

    // Request and read the forecast.
    const forecastResponse = await fetch(forecastUrl, {
      signal: AbortSignal.timeout(10000)
    });
    const forecastData = await forecastResponse.json();

    // Handle an unsuccessful forecast request.
    if (!forecastResponse.ok) {
      return res.status(502).json({
        message: 'Forecast request failed.',
        providerStatus: forecastResponse.status
      });
    }

    // Send the fields our mobile app will display.
    res.json({
      city: location.name,
      country: location.country,
      temperatureC: weatherData.main.temp,
      feelsLikeC: weatherData.main.feels_like,
      humidityPercent: weatherData.main.humidity,
      windSpeedKmh: Math.round(weatherData.wind.speed * 3.6),
      description: weatherData.weather[0].description,
      icon: weatherData.weather[0].icon,
      forecast: buildDailyForecast(
        forecastData.list,
        forecastData.city.timezone
      ),
      timezoneOffsetSeconds: forecastData.city.timezone
    });
  } catch {
    res.status(502).json({
      message: 'Could not reach OpenWeather.'
    });
  }
});
// Start listening for requests.
app.listen(PORT, () => {
  console.log(`WTForecast API running at http://localhost:${PORT}`);
});