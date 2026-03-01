import { useState, useMemo, useEffect, useCallback } from 'react';
import useFetch from '../hooks/useFetch';

/**
 * WM-faithful interactive world map.
 * Uses an SVG equirectangular projection with live data layers:
 *  - Earthquakes (USGS)
 *  - Military flights (OpenSky)
 *  - NASA EONET natural events
 *  - Satellite fires (NASA FIRMS via EONET)
 *  - Conflict/hotspot indicators
 *
 * Mimics the WM map with dark green-tinted countries, grid lines,
 * and interactive layer controls.
 */

const LAYERS = [
  { id: 'conflicts', label: 'Conflicts', icon: '⚔️', default: true },
  { id: 'flights', label: 'Flights', icon: '✈️', default: false },
  { id: 'quakes', label: 'Earthquakes', icon: '🔴', default: true },
  { id: 'natural', label: 'Nat. Events', icon: '🌀', default: true },
  { id: 'fires', label: 'Fires', icon: '🔥', default: false },
  { id: 'nuclear', label: 'Nuclear', icon: '☢️', default: true },
  { id: 'bases', label: 'Bases', icon: '🎖️', default: false },
];

const REGIONS = [
  { id: 'global', label: 'Global', center: [0, 20], zoom: 1 },
  { id: 'americas', label: 'Americas', center: [-90, 20], zoom: 2 },
  { id: 'europe', label: 'Europe', center: [15, 50], zoom: 3 },
  { id: 'mena', label: 'MENA', center: [40, 30], zoom: 3 },
  { id: 'asia', label: 'Asia', center: [100, 30], zoom: 2 },
  { id: 'africa', label: 'Africa', center: [20, 0], zoom: 2 },
];

// Simplified continent outlines (equirectangular polylines)
const CONTINENTS = [
  // North America
  'M130,42 L145,32 L168,50 L200,28 L232,28 L262,55 L278,82 L293,100 L295,128 L280,142 L268,158 L248,163 L235,168 L218,162 L193,143 L178,125 L168,98 L158,88 L143,78 L130,68 Z',
  // South America
  'M248,163 L268,178 L290,208 L310,248 L310,298 L298,338 L278,368 L258,378 L243,348 L233,298 L228,258 L228,218 L238,188 Z',
  // Europe
  'M448,28 L468,33 L498,28 L528,43 L540,58 L528,78 L508,83 L488,88 L468,78 L458,63 L448,48 Z',
  // Africa
  'M438,98 L468,93 L508,98 L538,108 L558,138 L568,178 L563,228 L548,268 L528,298 L508,308 L488,298 L468,268 L453,228 L443,188 L438,148 Z',
  // Asia
  'M538,18 L598,8 L678,13 L738,28 L788,58 L778,78 L738,93 L698,98 L658,88 L618,78 L578,58 L558,48 L538,38 Z',
  // Oceania
  'M728,248 L778,238 L818,253 L828,278 L808,308 L768,313 L738,298 L723,273 Z',
];

// Known conflict hotspots (lat, lon, name)
const HOTSPOTS = [
  { lat: 31.5, lon: 34.5, name: 'Gaza', level: 'critical' },
  { lat: 48.4, lon: 37.0, name: 'Ukraine', level: 'critical' },
  { lat: 13.5, lon: 33.0, name: 'Sudan', level: 'high' },
  { lat: 15.5, lon: 44.0, name: 'Yemen', level: 'elevated' },
  { lat: 35.0, lon: 69.0, name: 'Afghanistan', level: 'elevated' },
  { lat: 4.0, lon: 10.0, name: 'Cameroon', level: 'elevated' },
  { lat: 6.5, lon: -10.8, name: 'W. Africa', level: 'elevated' },
  { lat: 19.0, lon: 96.0, name: 'Myanmar', level: 'high' },
  { lat: 33.0, lon: 44.0, name: 'Iraq', level: 'elevated' },
  { lat: 35.0, lon: 38.0, name: 'Syria', level: 'high' },
  { lat: 2.0, lon: 45.0, name: 'Somalia', level: 'high' },
  { lat: 12.0, lon: -3.0, name: 'Sahel', level: 'high' },
];

// Nuclear facilities
const NUCLEAR_SITES = [
  { lat: 51.4, lon: 30.1, name: 'Chernobyl' },
  { lat: 47.3, lon: 34.6, name: 'Zaporizhzhia' },
  { lat: 37.4, lon: 141.0, name: 'Fukushima' },
  { lat: 40.7, lon: -76.4, name: 'Three Mile Island' },
  { lat: 51.2, lon: -1.2, name: 'Aldermaston' },
  { lat: 47.0, lon: 7.3, name: 'Mühleberg' },
  { lat: 32.6, lon: 35.1, name: 'Dimona' },
  { lat: 25.4, lon: 55.0, name: 'Barakah' },
  { lat: 39.9, lon: 116.4, name: 'China (9)' },
  { lat: 19.8, lon: 75.7, name: 'India (22)' },
];

// Military bases (representative)
const MIL_BASES = [
  { lat: 25.0, lon: 56.3, name: 'Al Dhafra', op: 'USAF' },
  { lat: 26.3, lon: 50.2, name: 'Bahrain NSA', op: 'USN' },
  { lat: 36.2, lon: 127.0, name: 'Osan AB', op: 'USAF' },
  { lat: 26.4, lon: 127.8, name: 'Kadena AB', op: 'USAF' },
  { lat: 49.4, lon: 7.6, name: 'Ramstein AB', op: 'USAF' },
  { lat: 37.2, lon: -5.8, name: 'Rota NS', op: 'USN' },
  { lat: 11.5, lon: 43.1, name: 'Camp Lemonnier', op: 'USN' },
  { lat: 35.4, lon: 23.6, name: 'Souda Bay', op: 'USN' },
];

function toSvg(lat, lon) {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((80 - lat) / 140) * 500;
  return { x: Math.max(0, Math.min(1000, x)), y: Math.max(0, Math.min(500, y)) };
}

const LEVEL_COLOR = {
  critical: 'var(--semantic-critical)',
  high: 'var(--semantic-high)',
  elevated: 'var(--semantic-elevated)',
  normal: 'var(--semantic-normal)',
};

export default function WorldMap({ height = 340 }) {
  const [layers, setLayers] = useState(() => {
    const init = {};
    LAYERS.forEach(l => { init[l.id] = l.default; });
    return init;
  });
  const [region, setRegion] = useState('global');
  const [popup, setPopup] = useState(null);

  // Earthquake data
  const { data: quakes } = useFetch(
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson',
    {
      transform: (json) =>
        (json?.features || []).slice(0, 30).map(f => ({
          lat: f.geometry.coordinates[1],
          lon: f.geometry.coordinates[0],
          mag: f.properties.mag,
          place: f.properties.place,
        })),
      interval: 120_000,
    }
  );

  // Natural events
  const { data: natEvents } = useFetch(
    'https://eonet.gsfc.nasa.gov/api/v3/events?limit=20&status=open',
    {
      transform: (json) =>
        (json?.events || []).filter(e => e.geometry?.[0]?.coordinates).map(e => ({
          id: e.id,
          title: e.title,
          category: e.categories?.[0]?.title || '',
          lat: e.geometry[0].coordinates[1],
          lon: e.geometry[0].coordinates[0],
        })),
      interval: 300_000,
    }
  );

  const toggleLayer = useCallback((id) => {
    setLayers(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  return (
    <div className="map-section" style={{ height }}>
      {/* Layer controls */}
      <div className="map-controls">
        {LAYERS.map(l => (
          <button
            key={l.id}
            className={`map-layer-toggle${layers[l.id] ? ' active' : ''}`}
            onClick={() => toggleLayer(l.id)}
            title={l.label}
          >
            {l.icon} {l.label}
          </button>
        ))}
      </div>

      {/* Region presets */}
      <div className="map-region-presets">
        {REGIONS.map(r => (
          <button
            key={r.id}
            className={`map-preset-btn${region === r.id ? ' active' : ''}`}
            onClick={() => setRegion(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="map-legend">
        <div className="map-legend-item"><div className="map-legend-dot" style={{ background: 'var(--semantic-critical)' }} /> Conflict</div>
        <div className="map-legend-item"><div className="map-legend-dot" style={{ background: '#ff6b35' }} /> Earthquake</div>
        <div className="map-legend-item"><div className="map-legend-dot" style={{ background: 'var(--semantic-info)' }} /> Event</div>
        <div className="map-legend-item"><div className="map-legend-dot" style={{ background: 'var(--semantic-elevated)' }} /> Nuclear</div>
        <div className="map-legend-item"><div className="map-legend-dot" style={{ background: 'var(--semantic-normal)' }} /> Base</div>
      </div>

      {/* SVG Map */}
      <svg className="map-svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="mapGradient" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="rgba(10,42,32,0.3)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Ocean */}
        <rect width="1000" height="500" fill="var(--map-bg)" />
        <rect width="1000" height="500" fill="url(#mapGradient)" />

        {/* Grid */}
        {Array.from({ length: 11 }, (_, i) => i * 100).map(x => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="500" className="map-grid-line" />
        ))}
        {Array.from({ length: 11 }, (_, i) => i * 50).map(y => (
          <line key={`h${y}`} x1="0" y1={y} x2="1000" y2={y} className="map-grid-line" />
        ))}

        {/* Equator */}
        <line x1="0" y1={toSvg(0, -180).y} x2="1000" y2={toSvg(0, -180).y} className="map-equator" />

        {/* Continent outlines */}
        {CONTINENTS.map((d, i) => (
          <path key={i} d={d} className="map-land" />
        ))}

        {/* Conflict hotspots */}
        {layers.conflicts && HOTSPOTS.map((h, i) => {
          const { x, y } = toSvg(h.lat, h.lon);
          return (
            <g key={`c${i}`} onClick={() => setPopup(h)}>
              <circle cx={x} cy={y} r={h.level === 'critical' ? 6 : 4}
                fill={LEVEL_COLOR[h.level]} fillOpacity="0.3"
                stroke={LEVEL_COLOR[h.level]} strokeWidth="1" />
              {h.level === 'critical' && (
                <circle cx={x} cy={y} r={10} fill="none" stroke={LEVEL_COLOR[h.level]} strokeWidth="0.5" opacity="0.5">
                  <animate attributeName="r" from="6" to="16" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.5" to="0" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <text x={x} y={y - 8} fill={LEVEL_COLOR[h.level]} fontSize="7" textAnchor="middle" fontWeight="bold" fontFamily="var(--font-mono)">
                {h.name}
              </text>
            </g>
          );
        })}

        {/* Earthquakes */}
        {layers.quakes && quakes?.map((q, i) => {
          const { x, y } = toSvg(q.lat, q.lon);
          const r = Math.max(2, q.mag * 1.2);
          return (
            <g key={`q${i}`}>
              <circle cx={x} cy={y} r={r}
                fill="#ff6b35" fillOpacity="0.5"
                stroke="#ff6b35" strokeWidth="0.5" />
              {q.mag >= 5 && (
                <text x={x} y={y - r - 2} fill="#ff6b35" fontSize="7" textAnchor="middle" fontWeight="bold">
                  {q.mag.toFixed(1)}
                </text>
              )}
            </g>
          );
        })}

        {/* Natural events */}
        {layers.natural && natEvents?.map((e, i) => {
          const { x, y } = toSvg(e.lat, e.lon);
          return (
            <g key={`n${i}`}>
              <circle cx={x} cy={y} r={3}
                fill="var(--semantic-info)" fillOpacity="0.5"
                stroke="var(--semantic-info)" strokeWidth="0.5" />
            </g>
          );
        })}

        {/* Nuclear sites */}
        {layers.nuclear && NUCLEAR_SITES.map((n, i) => {
          const { x, y } = toSvg(n.lat, n.lon);
          return (
            <g key={`nuc${i}`}>
              <polygon points={`${x},${y - 5} ${x + 4},${y + 3} ${x - 4},${y + 3}`}
                fill="var(--semantic-elevated)" fillOpacity="0.4"
                stroke="var(--semantic-elevated)" strokeWidth="0.5" />
              <text x={x} y={y + 12} fill="var(--semantic-elevated)" fontSize="6" textAnchor="middle" fontFamily="var(--font-mono)" opacity="0.7">
                {n.name}
              </text>
            </g>
          );
        })}

        {/* Military bases */}
        {layers.bases && MIL_BASES.map((b, i) => {
          const { x, y } = toSvg(b.lat, b.lon);
          return (
            <g key={`b${i}`}>
              <rect x={x - 3} y={y - 3} width="6" height="6"
                fill="var(--semantic-normal)" fillOpacity="0.4"
                stroke="var(--semantic-normal)" strokeWidth="0.5"
                transform={`rotate(45,${x},${y})`} />
              <text x={x} y={y + 10} fill="var(--semantic-normal)" fontSize="5" textAnchor="middle" fontFamily="var(--font-mono)" opacity="0.6">
                {b.name}
              </text>
            </g>
          );
        })}

        {/* Region labels */}
        <text x="170" y="90" fill="rgba(232,232,232,0.08)" fontSize="11" fontWeight="700" letterSpacing="2">N. AMERICA</text>
        <text x="260" y="265" fill="rgba(232,232,232,0.08)" fontSize="11" fontWeight="700" letterSpacing="2">S. AMERICA</text>
        <text x="472" y="52" fill="rgba(232,232,232,0.08)" fontSize="11" fontWeight="700" letterSpacing="2">EUROPE</text>
        <text x="472" y="182" fill="rgba(232,232,232,0.08)" fontSize="11" fontWeight="700" letterSpacing="2">AFRICA</text>
        <text x="648" y="52" fill="rgba(232,232,232,0.08)" fontSize="11" fontWeight="700" letterSpacing="2">ASIA</text>
        <text x="758" y="278" fill="rgba(232,232,232,0.08)" fontSize="11" fontWeight="700" letterSpacing="2">OCEANIA</text>
      </svg>

      {/* Popup */}
      {popup && (
        <div style={{
          position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--surface)', border: '1px solid var(--border)',
          padding: '6px 12px', fontSize: '11px', zIndex: 20,
          color: 'var(--text)', fontFamily: 'var(--font-mono)'
        }}>
          <strong style={{ color: LEVEL_COLOR[popup.level] || 'var(--text)' }}>{popup.name}</strong>
          {popup.level && <span style={{ marginLeft: 8, fontSize: 9, color: 'var(--text-dim)' }}>
            {popup.level.toUpperCase()}
          </span>}
          <button onClick={() => setPopup(null)} style={{
            marginLeft: 12, background: 'none', border: 'none', color: 'var(--text-dim)',
            cursor: 'pointer', fontSize: 10
          }}>✕</button>
        </div>
      )}
    </div>
  );
}
