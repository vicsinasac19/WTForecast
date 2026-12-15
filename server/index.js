const path = require('node:path');

// Resolve .env relative to this file, even when npm start runs from the root.
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });
const createApp = require('./app');
const port = Number(process.env.PORT) || 3000;

if (!process.env.OPENWEATHER_API_KEY) {
  console.warn('Set OPENWEATHER_API_KEY in server/.env before searching for weather.');
}

const server = createApp({ apiKey: process.env.OPENWEATHER_API_KEY })
  .listen(port, '0.0.0.0', () => {
    console.log('WTForecast running at http://localhost:' + port);
  });

// Allow a hosting provider to stop the service cleanly.
process.on('SIGTERM', () => server.close());
