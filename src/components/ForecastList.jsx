import { formatDate, iconUrl } from '../lib/format';

export default function ForecastList({ days = [] }) {
  return (
    <section className="forecast-section" aria-labelledby="forecast-heading">
      <div className="section-heading">
        <div><p className="eyebrow">Plan a little further</p><h2 id="forecast-heading">Five-day outlook</h2></div>
        <span className="muted">Celsius · local dates</span>
      </div>
      {days.length ? <div className="forecast-grid" tabIndex="0" aria-label="Daily forecasts. Scroll horizontally on smaller screens.">
        {days.map((day) => (
          <article className="forecast-card" key={day.date}>
            <p className="forecast-weekday">{formatDate(day.date, { weekday: 'short' }).split(',')[0]}</p>
            <p className="muted">{formatDate(day.date)}</p>
            {iconUrl(day.icon) && <img src={iconUrl(day.icon)} width="72" height="72" alt="" loading="lazy" />}
            <p className="forecast-temperatures"><strong>{Math.round(day.highC)}°</strong><span>{Math.round(day.lowC)}°</span></p>
            <p className="forecast-condition">{day.description}</p>
            <p className="forecast-note">At {day.sampleTimeLocal} local</p>
            {day.isPartial && <span className="partial-tag">Partial day</span>}
          </article>
        ))}
      </div> : <p className="empty-forecast">Daily forecasts are unavailable for this location right now.</p>}
      <p className="data-note">OpenWeather · Highs and lows summarize available 3-hour readings.
        Conditions are sampled once per day; partial days have fewer than eight readings.</p>
    </section>
  );
}
