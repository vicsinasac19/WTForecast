import { useEffect, useRef, useState } from 'react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import ForecastList from './components/ForecastList';
import HistoryBanner from './components/HistoryBanner';
import { requestJson } from './lib/api';
import { localDate } from './lib/format';
import './App.css';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function search(value) {
    if (loading) return;
    const trimmed = value.trim();
    if (!trimmed) { setError('Please enter a city name.'); return; }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setCity(value);
    setError('');
    setLoading(true);
    try {
      const data = await requestJson('/weather?city=' + encodeURIComponent(trimmed),
        { signal: controller.signal });
      if (!controller.signal.aborted) setWeather(data);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const historyDate = localDate(weather?.timezoneOffsetSeconds);
  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="WTForecast home"><span className="brand-mark" aria-hidden="true">W</span>WTForecast</a>
        <span className="header-tagline">A clearer view of your day.</span>
      </header>
      <main>
        <div className="intro">
          <p className="eyebrow">Look ahead. Step outside.</p>
          <h1>Whatever the weather,<br />make it your day.</h1>
          <p>Current conditions, a five-day outlook, and a little perspective from the past.</p>
        </div>
        <SearchBar city={city} onChange={setCity} loading={loading}
          onSubmit={(event) => { event.preventDefault(); search(city); }} />
        {error && <div className="error-message" role="alert">{error}
          {weather && <span> The previous forecast remains below.</span>}</div>}
        <p className="search-status" role="status" aria-live="polite">
          {loading ? 'Getting the latest conditions…' : weather ? 'Showing weather for ' + weather.city + ', ' + weather.country : ''}
        </p>
        <div className="dashboard-grid">
          {weather ? <WeatherCard key={weather.city + weather.fetchedAt} weather={weather} /> :
            <section className="welcome-card" aria-labelledby="welcome-heading">
              <div className="sky-illustration" aria-hidden="true"><span className="sun" /><span className="cloud" /></div>
              <p className="eyebrow">Your next adventure starts here</p>
              <h2 id="welcome-heading">What’s it like out there?</h2>
              <p>Search a city to see what the day has in store.</p>
              <div className="city-suggestions">
                {['Montreal,CA', 'Toronto,CA', 'Vancouver,CA'].map((value) =>
                  <button key={value} disabled={loading} onClick={() => search(value)}>{value.split(',')[0]} <span aria-hidden="true">↗</span></button>)}
              </div>
            </section>}
          <HistoryBanner key={historyDate} date={historyDate} />
        </div>
        {weather && <ForecastList days={weather.forecast} />}
      </main>
      <footer className="site-footer"><span className="footer-brand">WTForecast</span>
        <p>Weather by <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">OpenWeather</a>.
          History from Muffin Labs / Wikipedia.</p><span>Built for curious days.</span></footer>
    </div>
  );
}
