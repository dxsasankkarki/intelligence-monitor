import useFetch from '../hooks/useFetch';

const NASA_EONET_URL = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=12';

const categoryIcon = {
  Wildfires: '🔥',
  'Severe Storms': '🌀',
  Volcanoes: '🌋',
  Floods: '🌊',
  Earthquakes: '🫨',
  'Sea and Lake Ice': '🧊',
  Drought: '☀️',
  Landslides: '🪨',
  'Snow': '❄️',
  'Temperature Extremes': '🌡️',
};

function daysAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return 'today';
  if (d === 1) return '1 day ago';
  return `${d} days ago`;
}

export default function LiveNaturalEvents() {
  const { data, error, loading, lastUpdated } = useFetch(NASA_EONET_URL, {
    transform: (json) =>
      (json.events || []).map((e) => ({
        id: e.id,
        title: e.title,
        category: e.categories?.[0]?.title ?? 'Unknown',
        date: e.geometry?.[0]?.date,
        link: e.link,
      })),
    interval: 10 * 60 * 1000,
  });

  return (
    <div className="live-panel events-panel">
      <div className="panel-header">
        <h3>
          <span className="pulse orange" /> Natural Events (NASA EONET)
        </h3>
        {lastUpdated && (
          <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>
        )}
      </div>

      {loading && <p className="panel-status">Loading environmental events…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}

      {data && data.length === 0 && (
        <p className="panel-status">No active natural events.</p>
      )}

      {data && data.length > 0 && (
        <ul className="events-list">
          {data.map((ev) => (
            <li key={ev.id}>
              <span className="event-icon">
                {categoryIcon[ev.category] || '🌍'}
              </span>
              <div className="event-info">
                <a href={ev.link} target="_blank" rel="noopener noreferrer">
                  {ev.title}
                </a>
                <span className="meta">
                  {ev.category} · {ev.date ? daysAgo(ev.date) : ''}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
