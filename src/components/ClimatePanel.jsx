import useFetch from '../hooks/useFetch';

// Open-Meteo Weather API for major world cities – current conditions
const CITIES = [
  { name: 'New York', lat: 40.71, lon: -74.01 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Moscow', lat: 55.76, lon: 37.62 },
  { name: 'Cairo', lat: 30.04, lon: 31.24 },
  { name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { name: 'São Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Beijing', lat: 39.90, lon: 116.41 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Nairobi', lat: -1.29, lon: 36.82 },
  { name: 'Dubai', lat: 25.20, lon: 55.27 },
  { name: 'Mexico City', lat: 19.43, lon: -99.13 },
];

const lats = CITIES.map((c) => c.lat).join(',');
const lons = CITIES.map((c) => c.lon).join(',');
const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;

const WMO_ICONS = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 53: '🌦️', 55: '🌧️',
  61: '🌧️', 63: '🌧️', 65: '🌧️',
  71: '🌨️', 73: '🌨️', 75: '❄️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  95: '⛈️', 96: '⛈️', 99: '⛈️',
};

function getIcon(code) {
  return WMO_ICONS[code] || '🌍';
}

function tempColor(t) {
  if (t >= 40) return '#ef4444';
  if (t >= 30) return '#f97316';
  if (t >= 20) return '#eab308';
  if (t >= 10) return '#22c55e';
  if (t >= 0) return '#3b82f6';
  return '#a78bfa';
}

export default function ClimatePanel() {
  const { data, error, loading, lastUpdated } = useFetch(WEATHER_URL, {
    transform: (json) => {
      // Open-Meteo returns array for multi-location
      const results = Array.isArray(json) ? json : [json];
      return results.map((r, i) => ({
        city: CITIES[i]?.name ?? `City ${i}`,
        temp: r.current?.temperature_2m ?? null,
        feelsLike: r.current?.apparent_temperature ?? null,
        weatherCode: r.current?.weather_code ?? 0,
        wind: r.current?.wind_speed_10m ?? 0,
      }));
    },
    interval: 10 * 60 * 1000,
  });

  return (
    <div className="live-panel climate-panel">
      <div className="panel-header">
        <h3><span className="pulse cyan" /> Global Climate Monitor</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading climate data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <div className="climate-grid">
          {data.map((c) => (
            <div key={c.city} className="climate-card">
              <div className="climate-city">
                <span className="climate-icon">{getIcon(c.weatherCode)}</span>
                <strong>{c.city}</strong>
              </div>
              <span className="climate-temp" style={{ color: tempColor(c.temp) }}>
                {c.temp !== null ? `${c.temp.toFixed(1)}°C` : '—'}
              </span>
              <span className="climate-detail">
                Feels {c.feelsLike?.toFixed(0) ?? '—'}° · 💨 {c.wind?.toFixed(0) ?? 0} km/h
              </span>
            </div>
          ))}
        </div>
      )}
      <p className="disclaimer">Source: Open-Meteo (WMO weather codes).</p>
    </div>
  );
}
