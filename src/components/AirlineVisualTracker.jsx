import { useState, useMemo, useCallback } from 'react';
import useFetch from '../hooks/useFetch';

/*
 * Visual Airline Tracker
 * Plots live aircraft on an equirectangular world-map canvas.
 * Uses OpenSky Network free API (unauthenticated — rate-limited).
 * Bounding box: roughly global view lat -60..80, lon -180..180
 */

const OPENSKY_URL =
  'https://opensky-network.org/api/states/all';

const MIL_PREFIX =
  /^(RCH|EVAC|DUKE|JAKE|KING|REACH|TOPCAT|SPAR|SAM|EXEC|NATO|RRR|RAF|ASCOT|FORTE|DOOM|LAGR|NCHO|VIPER)/i;

const AIRLINE_CODES = {
  AAL: 'American', UAL: 'United', DAL: 'Delta', SWA: 'Southwest',
  BAW: 'British Airways', DLH: 'Lufthansa', AFR: 'Air France', KLM: 'KLM',
  QFA: 'Qantas', SIA: 'Singapore', UAE: 'Emirates', ETH: 'Ethiopian',
  CCA: 'Air China', ANA: 'All Nippon', JAL: 'Japan Air', THY: 'Turkish',
  RYR: 'Ryanair', EZY: 'easyJet', WZZ: 'Wizz Air', FDX: 'FedEx',
  UPS: 'UPS', GTI: 'Atlas Air',
};

function getAirline(callsign) {
  const prefix = (callsign || '').slice(0, 3).toUpperCase();
  return AIRLINE_CODES[prefix] || null;
}

// Convert lat/lon to SVG coordinates on a 1000x500 equirectangular map
function toSvg(lat, lon) {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((80 - lat) / 140) * 500; // lat range -60 to 80
  return { x: Math.max(0, Math.min(1000, x)), y: Math.max(0, Math.min(500, y)) };
}

// Rotation angle from heading (true_track in degrees)
function headingArrow(deg) {
  if (deg == null) return 0;
  return deg;
}

function altFt(m) { return m ? `${Math.round(m * 3.281).toLocaleString()} ft` : '—'; }
function spdKts(ms) { return ms ? `${Math.round(ms * 1.944)} kts` : '—'; }

// Simple continent outlines (very rough equirectangular polylines)
const CONTINENT_PATHS = [
  // North America (simplified)
  'M130,45 L145,35 L165,52 L200,30 L230,30 L260,55 L275,82 L290,100 L295,130 L280,145 L270,160 L250,165 L240,170 L220,165 L195,145 L180,128 L170,100 L160,90 L145,80 L130,70 Z',
  // South America
  'M250,165 L270,180 L290,210 L310,250 L310,300 L300,340 L280,370 L260,380 L245,350 L235,300 L230,260 L230,220 L240,190 Z',
  // Europe
  'M450,30 L470,35 L500,30 L530,45 L540,60 L530,80 L510,85 L490,90 L470,80 L460,65 L450,50 Z',
  // Africa
  'M440,100 L470,95 L510,100 L540,110 L560,140 L570,180 L565,230 L550,270 L530,300 L510,310 L490,300 L470,270 L455,230 L445,190 L440,150 Z',
  // Asia
  'M540,20 L600,10 L680,15 L740,30 L790,60 L780,80 L740,95 L700,100 L660,90 L620,80 L580,60 L560,50 L540,40 Z',
  // Australia
  'M730,250 L780,240 L820,255 L830,280 L810,310 L770,315 L740,300 L725,275 Z',
];

export default function AirlineVisualTracker() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all'); // all | commercial | military | cargo

  const { data, error, loading, lastUpdated } = useFetch(OPENSKY_URL, {
    transform: (json) => {
      const states = json?.states || [];
      return states
        .filter((s) => s[1]?.trim() && s[5] != null && s[6] != null)
        .slice(0, 800) // cap for perf
        .map((s) => {
          const callsign = (s[1] || '').trim();
          const isMil = MIL_PREFIX.test(callsign);
          const airline = getAirline(callsign);
          const isCargo = /^(FDX|UPS|GTI|CLX|CKS|ABW)/i.test(callsign);
          return {
            icao24: s[0],
            callsign,
            country: s[2] || '',
            lon: s[5],
            lat: s[6],
            altitude: s[7],
            velocity: s[9],
            heading: s[10],
            onGround: s[8],
            isMil,
            isCargo,
            airline,
            type: isMil ? 'military' : isCargo ? 'cargo' : 'commercial',
          };
        });
    },
    interval: 15_000, // 15s for smoother visual updates
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    if (filter === 'all') return data;
    return data.filter((a) => a.type === filter);
  }, [data, filter]);

  const stats = useMemo(() => {
    if (!data) return null;
    return {
      total: data.length,
      commercial: data.filter((a) => a.type === 'commercial').length,
      military: data.filter((a) => a.type === 'military').length,
      cargo: data.filter((a) => a.type === 'cargo').length,
      airborne: data.filter((a) => !a.onGround).length,
    };
  }, [data]);

  const handleDotClick = useCallback((ac) => {
    setSelected((prev) => (prev?.icao24 === ac.icao24 ? null : ac));
  }, []);

  return (
    <div className="live-panel avt-panel">
      <div className="panel-header">
        <h3><span className="pulse green" /> Airline Visual Tracker</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>

      {/* Stats bar */}
      {stats && (
        <div className="avt-stats">
          <span className="avt-stat">✈️ <strong>{stats.total}</strong> tracked</span>
          <span className="avt-stat">🛫 <strong>{stats.airborne}</strong> airborne</span>
          <span className="avt-stat avt-comm">{stats.commercial} commercial</span>
          <span className="avt-stat avt-mil">{stats.military} military</span>
          <span className="avt-stat avt-cargo">{stats.cargo} cargo</span>
        </div>
      )}

      {/* Filter tabs */}
      <div className="avt-filters">
        {['all', 'commercial', 'military', 'cargo'].map((f) => (
          <button
            key={f}
            className={`avt-filter${filter === f ? ' active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? '🌍 All' : f === 'commercial' ? '✈️ Commercial' : f === 'military' ? '🎖️ Military' : '📦 Cargo'}
          </button>
        ))}
      </div>

      {loading && <p className="panel-status">Loading live flight data…</p>}
      {error && <p className="panel-status error">⚠ {error} — OpenSky may rate-limit.</p>}

      {/* Visual Map */}
      {filtered.length > 0 && (
        <div className="avt-map-wrap">
          <svg className="avt-map" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet">
            {/* Background */}
            <defs>
              <radialGradient id="mapGlow" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="rgba(59,130,246,0.06)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <filter id="dotGlow">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="1000" height="500" fill="rgba(8,18,36,0.6)" rx="8" />
            <rect width="1000" height="500" fill="url(#mapGlow)" rx="8" />

            {/* Grid lines */}
            {[0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((x) => (
              <line key={`vg${x}`} x1={x} y1="0" x2={x} y2="500" stroke="rgba(148,163,184,0.06)" strokeWidth="0.5" />
            ))}
            {[0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500].map((y) => (
              <line key={`hg${y}`} x1="0" y1={y} x2="1000" y2={y} stroke="rgba(148,163,184,0.06)" strokeWidth="0.5" />
            ))}

            {/* Equator */}
            <line x1="0" y1={toSvg(0, -180).y} x2="1000" y2={toSvg(0, -180).y} stroke="rgba(59,130,246,0.15)" strokeWidth="0.8" strokeDasharray="6,4" />

            {/* Continent outlines */}
            {CONTINENT_PATHS.map((d, i) => (
              <path key={i} d={d} fill="rgba(148,163,184,0.04)" stroke="rgba(148,163,184,0.12)" strokeWidth="0.8" />
            ))}

            {/* Aircraft dots */}
            {filtered.map((ac) => {
              const { x, y } = toSvg(ac.lat, ac.lon);
              const isSelected = selected?.icao24 === ac.icao24;
              const color = ac.isMil ? '#f87171' : ac.isCargo ? '#fbbf24' : '#60a5fa';
              const size = isSelected ? 5 : 2.5;
              return (
                <g key={ac.icao24} onClick={() => handleDotClick(ac)} style={{ cursor: 'pointer' }}>
                  {/* Heading line */}
                  {ac.heading != null && !ac.onGround && (
                    <line
                      x1={x}
                      y1={y}
                      x2={x + Math.sin((ac.heading * Math.PI) / 180) * 12}
                      y2={y - Math.cos((ac.heading * Math.PI) / 180) * 12}
                      stroke={color}
                      strokeWidth={isSelected ? 1.5 : 0.7}
                      opacity={isSelected ? 0.9 : 0.4}
                    />
                  )}
                  {/* Dot */}
                  <circle
                    cx={x}
                    cy={y}
                    r={size}
                    fill={color}
                    opacity={isSelected ? 1 : 0.75}
                    filter={isSelected ? 'url(#dotGlow)' : undefined}
                  />
                  {isSelected && (
                    <circle cx={x} cy={y} r={12} fill="none" stroke={color} strokeWidth="1" opacity="0.4">
                      <animate attributeName="r" from="8" to="18" dur="1.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Map labels */}
            <text x="170" y="95" fill="rgba(148,163,184,0.2)" fontSize="10" fontWeight="600">N. AMERICA</text>
            <text x="260" y="270" fill="rgba(148,163,184,0.2)" fontSize="10" fontWeight="600">S. AMERICA</text>
            <text x="475" y="55" fill="rgba(148,163,184,0.2)" fontSize="10" fontWeight="600">EUROPE</text>
            <text x="475" y="185" fill="rgba(148,163,184,0.2)" fontSize="10" fontWeight="600">AFRICA</text>
            <text x="650" y="55" fill="rgba(148,163,184,0.2)" fontSize="10" fontWeight="600">ASIA</text>
            <text x="760" y="280" fill="rgba(148,163,184,0.2)" fontSize="10" fontWeight="600">OCEANIA</text>

            {/* Legend */}
            <circle cx="20" cy="480" r="3" fill="#60a5fa" />
            <text x="28" y="483" fill="rgba(148,163,184,0.5)" fontSize="8">Commercial</text>
            <circle cx="100" cy="480" r="3" fill="#f87171" />
            <text x="108" y="483" fill="rgba(148,163,184,0.5)" fontSize="8">Military</text>
            <circle cx="168" cy="480" r="3" fill="#fbbf24" />
            <text x="176" y="483" fill="rgba(148,163,184,0.5)" fontSize="8">Cargo</text>
          </svg>
        </div>
      )}

      {/* Selected aircraft detail card */}
      {selected && (
        <div className="avt-detail">
          <button className="avt-detail-close" onClick={() => setSelected(null)}>✕</button>
          <div className="avt-detail-head">
            <span className="avt-detail-callsign">{selected.callsign}</span>
            <span className={`avt-detail-type ${selected.type}`}>
              {selected.type === 'military' ? '🎖️ Military' : selected.type === 'cargo' ? '📦 Cargo' : '✈️ Commercial'}
            </span>
          </div>
          {selected.airline && <span className="avt-detail-airline">{selected.airline}</span>}
          <div className="avt-detail-grid">
            <div><span className="avt-detail-label">Country</span><span className="avt-detail-val">{selected.country}</span></div>
            <div><span className="avt-detail-label">Altitude</span><span className="avt-detail-val">{altFt(selected.altitude)}</span></div>
            <div><span className="avt-detail-label">Speed</span><span className="avt-detail-val">{spdKts(selected.velocity)}</span></div>
            <div><span className="avt-detail-label">Heading</span><span className="avt-detail-val">{selected.heading != null ? `${Math.round(selected.heading)}°` : '—'}</span></div>
            <div><span className="avt-detail-label">Position</span><span className="avt-detail-val">{selected.lat?.toFixed(2)}°, {selected.lon?.toFixed(2)}°</span></div>
            <div><span className="avt-detail-label">Status</span><span className="avt-detail-val">{selected.onGround ? '🔴 On Ground' : '🟢 Airborne'}</span></div>
          </div>
          <span className="meta">ICAO24: {selected.icao24}</span>
        </div>
      )}

      <p className="disclaimer">Source: OpenSky Network ADS-B. Positions update every 15s. Map is equirectangular projection.</p>
    </div>
  );
}
