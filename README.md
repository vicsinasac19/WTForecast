# WTForecast

A weather app for your computer browser and your phone. The React website and React Native/Expo app share one Express API for current conditions, a five-day outlook, and an animated **This Day in History** banner.

**Live website:** [wtforecast.onrender.com](https://wtforecast.onrender.com)

## Features

- City search with empty-input validation and optional country codes, such as `Montreal,CA`.
- Temperature and feels-like temperature in Celsius, humidity, wind in km/h, and weather icons.
- Five daily forecast summaries with city-local dates and horizontally scrollable cards on small screens.
- A responsive desktop website and a native mobile interface with reusable search, weather, forecast, and history components.
- A history card with a fade/slide transition, a Next event button, source links, and license attribution.
- Reduced-motion preferences respected on the website and phone.
- Loading feedback, clear errors, request timeouts, and preservation of the previous successful forecast.
- Independent history loading: a history outage does not stop the weather search.
- Server-side OpenWeather credentials, bounded caching, automated API checks, and a production web build.

## Stack and layout

| Location | Technology / purpose |
| --- | --- |
| `src/` | React 19.3 website, built with Vite 8 |
| `mobile/` | React Native 0.88.2, React 19.3.0, Expo SDK 58 |
| `server/` | Node.js, Express 5, OpenWeather and Muffin Labs integration |
| `server/tests/` | Node's built-in test runner with sample provider responses |
| `render.yaml` | Optional configuration for hosting the website and API together |

The mobile app remains linked to the existing Expo project. Its display name is WTForecast; its existing project slug is retained.

## Local setup

Use Node.js 24 LTS, npm, and Git. The tested Node version is recorded in `.node-version`.

For a new checkout of the completion branch:

```bash
git clone --branch finish-wtforecast https://github.com/vicsinasac19/WTForecast.git
cd WTForecast
npm ci
npm ci --prefix server
npm ci --prefix mobile
```

For an existing checkout, use your repository root, which may be named `skycast`. Install dependencies in the same locations if needed.

### 1. Configure the backend

Create `server/.env` from `server/.env.example` and insert your OpenWeather key:

```dotenv
OPENWEATHER_API_KEY=your_openweather_api_key_here
PORT=3000
```

If your `server/.env` already exists, keep using it. Local environment files are ignored by Git. The OpenWeather key belongs only on the server.

### 2. Start the API

In a terminal at the repository root:

```bash
npm run dev:server
```

Leave it running. Check [http://localhost:3000/api/health](http://localhost:3000/api/health).

### 3. Start the website

In a second terminal at the repository root:

```bash
npm run dev
```

Open the local address printed by Vite, normally [http://localhost:5173](http://localhost:5173). Vite forwards `/api` requests to port 3000. If your backend uses a different address, set `API_PROXY_TARGET` in a root `.env.local`.

To run the production website and API together instead:

```bash
npm run build
npm start
```

Then open [http://localhost:3000](http://localhost:3000). Stop the other backend process first if port 3000 is already in use.

### 4. Run the phone app

Install Expo Go on your phone. Create `mobile/.env` from `mobile/.env.example` and set the computer's local-network address:

```dotenv
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IPV4:3000
```

Use `ipconfig` in Windows Command Prompt to find the connected Wi-Fi or Ethernet adapter's IPv4 address. Replace the placeholder with that address. Do not append `/api`; the app adds it.

Keep the phone and computer on the same network. In a third terminal:

```bash
cd mobile
npx expo login
npm start
```

The start command explicitly targets Expo Go. Sign in to Expo Go on the iPhone with the same account as Expo CLI, scan the QR code using Camera, and open it in Expo Go.

Perform a full reload after changing `mobile/.env`. Restart the backend and Expo after applying code changes if an older process is still running.

## API

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Check that Express is running |
| `GET /api/weather?city=Toronto,CA` | Current weather and daily forecast summaries |
| `GET /api/history?date=2026-12-14` | A selection of historical events for a calendar date |

Weather fields: `city`, `country`, `temperatureC`, `feelsLikeC`, `humidityPercent`, `windSpeedKmh`, `description`, `icon`, `forecast`, `timezoneOffsetSeconds`, and `fetchedAt`.

Each forecast has `date`, `lowC`, `highC`, `description`, `icon`, `sampleTimeLocal`, and `isPartial`.

History returns `date`, plain-text `events`, and source/license links. The app requests the searched city's current local date, or the device's local date before a search. Calling the route without a date uses the server's UTC date.

| Status | Meaning |
| --- | --- |
| 400 | Invalid city or calendar date |
| 404 | City or API route not found |
| 502 | Provider request failed or returned incomplete data |
| 503 | Weather key is not configured |

Provider requests time out after ten seconds. Successful weather searches are cached for ten minutes; history selections are cached for 24 hours. Both caches have entry limits.

## Forecast details

OpenWeather provides three-hour readings. The backend groups them by the UTC offset supplied for the city, excludes earlier dates, and selects the first five available dates, starting with today when readings are available.

Highs and lows summarize the available readings, rather than full-day observed extremes. A day with fewer than eight readings is marked **Partial day**. The condition and icon come from the middle available reading, with its local sample time shown on the card.

Geocoding uses the first matching result. Add a country code to narrow ambiguous city searches.

## Checks

From the repository root:

```bash
npm run lint
npm test
npm run build
```

Or run all three with `npm run check`.

Tests cover city/date validation, time-zone and year boundaries, partial forecasts, zero and negative temperatures, upstream failures, caches, API status codes, and production website serving. They use sample responses and require no private API key.

Before submitting, also verify on the physical phone:

- Search two cities and confirm that conditions and forecast cards change.
- Submit an empty city and an unknown city; check the error messages.
- Scroll the page vertically and swipe the forecast horizontally.
- Use Next event and open the history source link.
- Check that the banner respects the phone's Reduce Motion setting.

The earlier current-weather/forecast milestone was verified on an iPhone in Expo Go. Recheck these interactions after applying the completion changes.

## Deploy on Render

The website and API can run as **one Node web service** from the repository root. Push the finished code before deploying.

| Setting | Value |
| --- | --- |
| Repository | `https://github.com/vicsinasac19/WTForecast` |
| Branch | The branch containing these completion changes |
| Root directory | Repository root; leave blank |
| Build command | `npm ci --include=dev && npm ci --prefix server && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Environment variable | `OPENWEATHER_API_KEY`, entered privately in Render |
| Plan | Free, if available for the workspace |

`render.yaml` provides the same settings as an optional Blueprint. Its secret is prompted during initial setup. The server uses Render's `PORT` and binds to `0.0.0.0`.

After deployment, open the service's HTTPS URL in a computer browser. In `mobile/.env`, set:

```dotenv
EXPO_PUBLIC_API_URL=https://wtforecast.onrender.com
```

Reload Expo Go. The phone can then reach the backend away from your home network. A sleeping free service may take time to start; retry a request after it wakes.

Expo Go development and standalone app distribution are separate steps. Store submission and iOS signing are outside the local Expo Go setup.

## Sources and attribution

- Weather data and icons: [OpenWeather](https://openweathermap.org/).
- History data: [Muffin Labs Today in History](https://history.muffinlabs.com/), derived from Wikipedia and licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The app displays a selection of unedited event text and includes source/license links.
- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).
- [Expo environment variables](https://docs.expo.dev/guides/environment-variables/).
- [React Native Animated](https://reactnative.dev/docs/0.88/animated).
- [Render Node/Express deployment](https://render.com/docs/deploy-node-express-app).
