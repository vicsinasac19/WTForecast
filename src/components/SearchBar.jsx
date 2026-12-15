export default function SearchBar({ city, onChange, onSubmit, loading }) {
  return (
    <form className="search-form" onSubmit={onSubmit}>
      <label htmlFor="city">Find your forecast</label>
      <div className="search-controls">
        <input id="city" value={city} onChange={(event) => onChange(event.target.value)}
          placeholder="City or city,country — e.g. Montreal,CA" maxLength={120}
          autoComplete="off" type="search" />
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>
    </form>
  );
}
