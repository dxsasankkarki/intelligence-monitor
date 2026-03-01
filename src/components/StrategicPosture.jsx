import { useMemo } from 'react';

// Static theater data inspired by upstream StrategicPosturePanel
const THEATERS = [
  {
    id: 'e-med', name: 'Eastern Mediterranean', shortName: 'E. MED',
    posture: 'elevated', assets: { fighters: 42, tankers: 8, awacs: 3, destroyers: 6, frigates: 9, carriers: 1 },
    operators: ['US', 'RU', 'IL', 'TR', 'FR'], trend: 'increasing', changePercent: 12,
    strikeCapable: true, lat: 34.5, lon: 33.0,
  },
  {
    id: 'black-sea', name: 'Black Sea / Ukraine', shortName: 'BLACK SEA',
    posture: 'critical', assets: { fighters: 68, tankers: 14, awacs: 5, destroyers: 4, frigates: 7, carriers: 0, drones: 85 },
    operators: ['RU', 'UA', 'US', 'NATO'], trend: 'increasing', changePercent: 24,
    strikeCapable: true, lat: 44.0, lon: 34.5,
  },
  {
    id: 'taiwan', name: 'Taiwan Strait / SCS', shortName: 'TAIWAN',
    posture: 'elevated', assets: { fighters: 56, tankers: 6, awacs: 4, destroyers: 8, frigates: 12, carriers: 2 },
    operators: ['CN', 'US', 'JP', 'TW'], trend: 'stable', changePercent: 3,
    strikeCapable: true, lat: 24.0, lon: 120.0,
  },
  {
    id: 'persian-gulf', name: 'Persian Gulf / Arabian Sea', shortName: 'GULF',
    posture: 'elevated', assets: { fighters: 38, tankers: 10, awacs: 2, destroyers: 5, frigates: 6, carriers: 1, patrol: 14 },
    operators: ['US', 'IR', 'SA', 'AE', 'UK'], trend: 'stable', changePercent: 5,
    strikeCapable: true, lat: 25.5, lon: 54.0,
  },
  {
    id: 'baltic', name: 'Baltic Sea / Nordics', shortName: 'BALTIC',
    posture: 'normal', assets: { fighters: 24, tankers: 4, awacs: 2, destroyers: 3, frigates: 8, submarines: 4 },
    operators: ['NATO', 'RU', 'FI', 'SE'], trend: 'stable', changePercent: 1,
    strikeCapable: false, lat: 58.0, lon: 20.0,
  },
  {
    id: 'red-sea', name: 'Red Sea / Bab el-Mandeb', shortName: 'RED SEA',
    posture: 'critical', assets: { fighters: 20, tankers: 4, destroyers: 4, frigates: 3, patrol: 8 },
    operators: ['US', 'UK', 'Houthi', 'IR'], trend: 'increasing', changePercent: 18,
    strikeCapable: true, lat: 14.0, lon: 42.5,
  },
];

const postureColor = { normal: '#22c55e', elevated: '#eab308', critical: '#ef4444' };
const trendIcon = { increasing: '↑', stable: '→', decreasing: '↓' };

function assetChips(assets) {
  const chips = [];
  if (assets.fighters) chips.push(`✈️ ${assets.fighters}`);
  if (assets.tankers) chips.push(`⛽ ${assets.tankers}`);
  if (assets.awacs) chips.push(`📡 ${assets.awacs}`);
  if (assets.drones) chips.push(`🛸 ${assets.drones}`);
  if (assets.carriers) chips.push(`🚢 ${assets.carriers}`);
  if (assets.destroyers) chips.push(`⚓ ${assets.destroyers}`);
  if (assets.frigates) chips.push(`🛳️ ${assets.frigates}`);
  if (assets.submarines) chips.push(`🦈 ${assets.submarines}`);
  if (assets.patrol) chips.push(`🔍 ${assets.patrol}`);
  return chips;
}

export default function StrategicPosture() {
  const theaters = useMemo(() => THEATERS, []);

  return (
    <div className="live-panel posture-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Strategic Theater Posture</h3>
      </div>
      <div className="posture-grid">
        {theaters.map((t) => (
          <div key={t.id} className="posture-card card">
            <div className="posture-head">
              <strong>{t.shortName}</strong>
              <span className="posture-badge" style={{ background: postureColor[t.posture] }}>
                {t.posture.toUpperCase()}
              </span>
            </div>
            <p className="posture-name">{t.name}</p>
            <div className="posture-chips">
              {assetChips(t.assets).map((chip) => (
                <span key={chip} className="asset-chip">{chip}</span>
              ))}
            </div>
            <div className="posture-footer">
              <span className="posture-ops">{t.operators.join(' · ')}</span>
              <span className={`posture-trend ${t.trend}`}>
                {trendIcon[t.trend]} {t.changePercent > 0 ? `+${t.changePercent}%` : `${t.changePercent}%`}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="disclaimer">Illustrative posture overview — connect ADS-B / AIS feeds for live data.</p>
    </div>
  );
}
