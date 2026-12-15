import { formatDate, iconUrl, localDate } from '../lib/format';

export default function WeatherCard({ weather }) {
  return (
    <section className="weather-card reveal" aria-labelledby="current-heading">
      <div className="weather-top">
        <div>
          <p className="eyebrow">Current conditions</p>
          <h2 id="current-heading">{weather.city}<span className="country">, {weather.country}</span></h2>
          <p className="muted">{formatDate(localDate(weather.timezoneOffsetSeconds),
            { weekday: 'long', month: 'long' })} · local date</p>
        </div>
        <span className="live-tag"><span />Live weather</span>
      </div>
      <div className="temperature-row">
        <p className="temperature">{Math.round(weather.temperatureC)}<span>°C</span></p>
        <div className="condition">
          {iconUrl(weather.icon) && <img src={iconUrl(weather.icon)} width="104" height="104" alt="" />}
          <p>{weather.description}</p>
        </div>
      </div>
      <div className="weather-metrics">
        <div><span>Feels like</span><strong>{Math.round(weather.feelsLikeC)}°C</strong></div>
        <div><span>Humidity</span><strong>{weather.humidityPercent}<small>%</small></strong></div>
        <div><span>Wind speed</span><strong>{weather.windSpeedKmh}<small> km/h</small></strong></div>
      </div>
    </section>
  );
}
