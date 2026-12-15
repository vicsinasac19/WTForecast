const express = require('express');
const path = require('node:path');
const { existsSync } = require('node:fs');
const createWeatherService = require('./weather');
const { createHistoryService } = require('./history');

// The same API serves both the native app and the website.
function createApp({ apiKey, fetchImpl, now, distPath = path.join(__dirname, '..', 'dist') } = {}) {
  const app = express();
  app.disable('x-powered-by');
  const getWeather = createWeatherService({ apiKey, fetchImpl, now });
  const getHistory = createHistoryService({ fetchImpl, now });

  app.get('/api/health', (req, res) => {
    res.json({ message: 'WTForecast server is running' });
  });
  app.get('/api/weather', async (req, res) => {
    res.json(await getWeather(req.query.city));
  });
  app.get('/api/history', async (req, res) => {
    res.json(await getHistory(req.query.date));
  });
  app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API route not found.' });
  });

  // One Render service can host the built website and the API together.
  if (existsSync(path.join(distPath, 'index.html'))) {
    app.use(express.static(distPath));
  } else {
    app.get('/', (req, res) => {
      res.status(503).json({ message: 'Build the website with npm run build, or use npm run dev.' });
    });
  }

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = Number.isInteger(error.status) ? error.status : 500;
    res.status(status).json({
      message: status === 500 ? 'Something went wrong. Please try again.' : error.message
    });
  });
  return app;
}

module.exports = createApp;
