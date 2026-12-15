import { useEffect, useState } from 'react';
import { requestJson } from '../lib/api';
import { formatDate } from '../lib/format';

export default function HistoryBanner({ date }) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);

  // History is independent, so weather stays usable if this request fails.
  useEffect(() => {
    const controller = new AbortController();
    requestJson('/history?date=' + date, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setHistory(data);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError('History is taking a break. Your weather is still available.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [date, attempt]);

  const event = history?.events?.[index];
  const retry = () => { setLoading(true); setError(''); setAttempt((value) => value + 1); };

  return (
    <aside className="history-card" aria-labelledby="history-heading">
      <p className="eyebrow">A moment to look back</p>
      <h2 id="history-heading">This day in history<span className="accent-dot">.</span></h2>
      <span className="history-date">{formatDate(date, { month: 'long' })}</span>
      {loading && <p className="history-status" role="status">Finding a moment in time…</p>}
      {error && <div className="history-status"><p>{error}</p><button className="text-button" onClick={retry}>Try again</button></div>}
      {event && !loading && !error && <>
        <div key={index} className="history-event reveal" aria-live="polite">
          <p className="history-year">{event.year}</p>
          <p className="history-text">{event.text}</p>
        </div>
        <div className="history-actions">
          <span>{index + 1} / {history.events.length}</span>
          <button className="text-button" disabled={history.events.length < 2}
            onClick={() => setIndex((value) => (value + 1) % history.events.length)}>
            Next event <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="history-source">
          <a href={history.source.url} target="_blank" rel="noreferrer">{history.source.title}</a>
          {' · '}<a href={history.source.licenseUrl} target="_blank" rel="noreferrer">{history.source.license}</a>
        </p>
      </>}
    </aside>
  );
}
