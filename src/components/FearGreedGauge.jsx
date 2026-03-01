import { useState, useEffect } from 'react';
import useFetch from '../hooks/useFetch';

const FNG_URL = 'https://api.alternative.me/fng/?limit=30';

function gaugeColor(value) {
  if (value <= 25) return '#ef4444';
  if (value <= 45) return '#f97316';
  if (value <= 55) return '#eab308';
  if (value <= 75) return '#22c55e';
  return '#3b82f6';
}

function gaugeLabel(value) {
  if (value <= 25) return 'Extreme Fear';
  if (value <= 45) return 'Fear';
  if (value <= 55) return 'Neutral';
  if (value <= 75) return 'Greed';
  return 'Extreme Greed';
}

function DonutGauge({ value }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const pct = value / 100;
  const color = gaugeColor(value);

  return (
    <svg viewBox="0 0 130 130" width="130" height="130" className="fng-donut">
      <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="10" />
      <circle
        cx="65" cy="65" r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c * (1 - pct)}`}
        transform="rotate(-90 65 65)"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x="65" y="58" textAnchor="middle" fill="#f1f7ff" fontSize="28" fontWeight="700">
        {value}
      </text>
      <text x="65" y="78" textAnchor="middle" fill={color} fontSize="11" fontWeight="600">
        {gaugeLabel(value)}
      </text>
    </svg>
  );
}

function Sparkline({ data, color }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 160;
  const h = 40;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="sparkline-svg">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export default function FearGreedGauge() {
  const { data, error, loading, lastUpdated } = useFetch(FNG_URL, {
    transform: (json) => {
      const entries = json?.data || [];
      return {
        current: Number(entries[0]?.value ?? 50),
        label: entries[0]?.value_classification ?? 'N/A',
        history: entries.map((e) => Number(e.value)).reverse(),
      };
    },
    interval: 10 * 60 * 1000,
  });

  return (
    <div className="live-panel fng-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> Fear &amp; Greed Index</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading sentiment data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <div className="fng-content">
          <DonutGauge value={data.current} />
          <div className="fng-spark-area">
            <p className="fng-label">30-Day History</p>
            <Sparkline data={data.history} color={gaugeColor(data.current)} />
          </div>
        </div>
      )}
      <p className="disclaimer">Source: alternative.me</p>
    </div>
  );
}
