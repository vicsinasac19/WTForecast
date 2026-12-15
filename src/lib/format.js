// Calendar-only dates must not shift into the previous day in another timezone.
export function formatDate(date, options = {}) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-CA', {
    month: 'short', day: 'numeric', timeZone: 'UTC', ...options
  });
}

export function localDate(offsetSeconds) {
  const now = new Date();
  if (Number.isFinite(offsetSeconds)) {
    return new Date(now.getTime() + offsetSeconds * 1000).toISOString().slice(0, 10);
  }
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-');
}

export function iconUrl(icon) {
  return /^(01|02|03|04|09|10|11|13|50)[dn]$/.test(icon)
    ? 'https://openweathermap.org/payload/api/media/file/' + icon + '@2x.png'
    : undefined;
}
