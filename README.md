# WTForecast

WTForecast is a weather forecasting app being built with React Native and Expo. The current milestone is a working native city search screen, tested on an iPhone with Expo Go.

**Status:** In development. Search currently validates the city name and displays a confirmation popup. Live weather data and forecast displays are planned.

## Current features

- City input connected to React state with `useState`.
- Search button connected to a `handleSearch` event handler.
- Leading and trailing spaces removed with `trim()`.
- Validation that rejects empty or whitespace-only city names.
- Native alerts for missing input and the selected city.
- Live updates through Expo Go when application changes are saved.

## Technology

| Technology | Version / role |
| --- | --- |
| JavaScript | Application language |
| React | 19.3.0; state and components |
| React Native | 0.88.2; native interface |
| Expo | SDK 58 (`~58.1.3`); development tools |
| Expo Go | Run and test the mobile app on a phone |
| OpenWeather | Planned weather data provider |

## Repository layout

The native app is in `mobile/` on the `expo-mobile` branch. The repository root retains the original Vite web prototype. Each app has its own `package.json` and dependencies.

| Path | Purpose |
| --- | --- |
| `mobile/App.js` | Native city input, search handler, validation, and alerts |
| `mobile/index.js` | Registers the native application |
| `mobile/app.json` | Expo app configuration and project link |
| `mobile/package.json` | Mobile dependencies and start scripts |
| `mobile/assets/` | App icons and splash assets |
| `src/App.jsx` | Original web prototype |
| `package.json` | Original web dependencies and scripts |

## Run the mobile app

### Prerequisites

- A Node.js LTS version supported by Expo SDK 58, with npm.
- Git.
- Expo Go installed on your phone.
- A free [Expo account](https://expo.dev/signup). On a physical iPhone, Expo CLI and Expo Go must be signed in to the same account.
- A computer and phone connected to the same Wi-Fi network for the default LAN connection.

### Install and start

Clone the branch containing the mobile app and install its locked dependencies:

```bash
git clone --branch expo-mobile https://github.com/vicsinasac19/WTForecast.git
cd WTForecast/mobile
npm ci
```

If you already have a checkout, switch to `expo-mobile` and run the mobile commands from its `mobile/` folder.

Sign in on your computer and start the server in Expo Go mode:

```bash
npx expo login
npx expo start --go
```

Open Expo Go on your phone and sign in to the same account. On an iPhone, scan the terminal's QR code using Camera and open the link in Expo Go.

Keep the terminal running while developing. Edit `mobile/App.js` in VS Code and save to see changes on the phone. Press `Ctrl+C` in the server terminal to stop it.

### Useful commands

Run these commands from `WTForecast/mobile`:

| Command | Purpose |
| --- | --- |
| `npx expo start --go` | Start the development server targeting Expo Go |
| `npx expo whoami` | Check which Expo account the terminal is using |
| `npx expo login` | Sign in to your Expo account |
| `npx expo-doctor` | Check the project configuration and dependencies |

If the terminal targets a development build, stop it and restart with `npx expo start --go`. If an iPhone reports a sign-in error, check that Expo Go and Expo CLI use the same account.

## Run the original web prototype

From the repository root, install the web dependencies and start Vite:

```bash
npm ci
npm run dev
```

The web prototype currently logs the submitted city to the console. Development is now focused on the native app in `mobile/`.

## Manual verification

The following behavior has been checked on a physical iPhone in Expo Go:

| Check | Verified result |
| --- | --- |
| Save a title change in `App.js` | The phone displays the updated title |
| Type a city | The input accepts and displays the text |
| Search with empty or whitespace-only input | An alert titled **Enter a city** asks for a city name |
| Search with a city name | An alert titled **City selected** displays the entered city |

These checks cover the current city search milestone. Weather API behavior will be verified when that integration is implemented.

## Planned features

- Resolve city names to coordinates with OpenWeather's Geocoding API.
- Display current temperature, conditions, humidity, wind speed, and weather icons.
- Add a five-day forecast using OpenWeather's three-hour forecast data.
- Add loading feedback and clear handling for unknown cities and network failures.
- Extract reusable search, current-weather, and forecast components.
- Improve the mobile layout and add an animated **This Day in History** banner.
- Prepare deployment and app distribution.

## Documentation

- [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)
- [Expo CLI](https://docs.expo.dev/more/expo-cli/)
- [Expo Go sign-in help for iPhone](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/)
- [React Native text input](https://reactnative.dev/docs/handling-text-input)
- [OpenWeather APIs](https://openweathermap.org/api)
