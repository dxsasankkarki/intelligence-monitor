import { useMemo } from 'react';

// Static data: major nuclear facilities worldwide (IAEA-sourced public knowledge)
const FACILITIES = [
  { name: 'Zaporizhzhia NPP', country: 'UA', type: 'NPP', reactors: 6, status: 'occupied', mw: 5700, lat: 47.51, lon: 34.59 },
  { name: 'Fukushima Daiichi', country: 'JP', type: 'Decommissioning', reactors: 6, status: 'decommissioning', mw: 0, lat: 37.42, lon: 141.03 },
  { name: 'Bruce Power', country: 'CA', type: 'NPP', reactors: 8, status: 'operational', mw: 6234, lat: 44.33, lon: -81.60 },
  { name: 'Kashiwazaki-Kariwa', country: 'JP', type: 'NPP', reactors: 7, status: 'shutdown', mw: 7965, lat: 37.43, lon: 138.60 },
  { name: 'Hanul', country: 'KR', type: 'NPP', reactors: 6, status: 'operational', mw: 5928, lat: 37.09, lon: 129.38 },
  { name: 'Gravelines', country: 'FR', type: 'NPP', reactors: 6, status: 'operational', mw: 5460, lat: 51.01, lon: 2.11 },
  { name: 'Palo Verde', country: 'US', type: 'NPP', reactors: 3, status: 'operational', mw: 3937, lat: 33.39, lon: -112.86 },
  { name: 'Hinkley Point C', country: 'GB', type: 'NPP', reactors: 2, status: 'under-construction', mw: 3260, lat: 51.21, lon: -3.13 },
  { name: 'Barakah', country: 'AE', type: 'NPP', reactors: 4, status: 'operational', mw: 5600, lat: 23.96, lon: 52.26 },
  { name: 'Akkuyu', country: 'TR', type: 'NPP', reactors: 4, status: 'under-construction', mw: 4800, lat: 36.15, lon: 33.53 },
  { name: 'Bushehr', country: 'IR', type: 'NPP', reactors: 1, status: 'operational', mw: 915, lat: 28.83, lon: 50.89 },
  { name: 'Natanz', country: 'IR', type: 'Enrichment', reactors: 0, status: 'operational', mw: 0, lat: 33.72, lon: 51.73 },
  { name: 'Yongbyon', country: 'KP', type: 'Research/Plutonium', reactors: 1, status: 'operational', mw: 5, lat: 39.80, lon: 125.75 },
  { name: 'Dimona', country: 'IL', type: 'Research', reactors: 1, status: 'operational', mw: 26, lat: 31.00, lon: 35.15 },
  { name: 'Rooppur', country: 'BD', type: 'NPP', reactors: 2, status: 'under-construction', mw: 2400, lat: 24.07, lon: 89.05 },
  { name: 'Kudankulam', country: 'IN', type: 'NPP', reactors: 4, status: 'operational', mw: 4000, lat: 8.17, lon: 77.71 },
  { name: 'Tianwan', country: 'CN', type: 'NPP', reactors: 8, status: 'operational', mw: 8120, lat: 34.69, lon: 119.46 },
  { name: 'ITER', country: 'FR', type: 'Fusion Research', reactors: 1, status: 'under-construction', mw: 0, lat: 43.71, lon: 5.78 },
];

const statusColor = {
  operational: '#22c55e',
  'under-construction': '#3b82f6',
  shutdown: '#eab308',
  decommissioning: '#94a3b8',
  occupied: '#ef4444',
};

const statusIcon = {
  operational: '🟢',
  'under-construction': '🔵',
  shutdown: '🟡',
  decommissioning: '⚪',
  occupied: '🔴',
};

export default function NuclearMonitor() {
  const facilities = useMemo(() => FACILITIES, []);

  const stats = useMemo(() => {
    const byStatus = {};
    let totalMW = 0;
    for (const f of facilities) {
      byStatus[f.status] = (byStatus[f.status] || 0) + 1;
      totalMW += f.mw;
    }
    return { byStatus, totalMW, total: facilities.length };
  }, [facilities]);

  return (
    <div className="live-panel nuclear-panel">
      <div className="panel-header">
        <h3><span className="pulse orange" /> Nuclear Facility Monitor</h3>
      </div>

      <div className="nuclear-summary">
        <span>☢️ Tracked: <strong>{stats.total}</strong></span>
        <span>⚡ Total Capacity: <strong>{(stats.totalMW / 1000).toFixed(1)} GW</strong></span>
        {Object.entries(stats.byStatus).map(([s, c]) => (
          <span key={s}>{statusIcon[s]} {s}: {c}</span>
        ))}
      </div>

      <div className="nuclear-grid">
        {facilities.map((f) => (
          <div key={f.name} className="nuclear-row">
            <div className="nuclear-name">
              <span>{statusIcon[f.status]}</span>
              <div>
                <strong>{f.name}</strong>
                <span className="meta">{f.country} · {f.type} · {f.reactors} unit{f.reactors !== 1 ? 's' : ''}</span>
              </div>
            </div>
            <div className="nuclear-meta">
              {f.mw > 0 && <span className="nuclear-mw">{f.mw.toLocaleString()} MW</span>}
              <span className="nuclear-status" style={{ color: statusColor[f.status] }}>{f.status}</span>
            </div>
          </div>
        ))}
      </div>

      <p className="disclaimer">Data: IAEA PRIS (public knowledge). Statuses are approximate.</p>
    </div>
  );
}
