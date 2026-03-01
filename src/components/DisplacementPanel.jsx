import { useState } from 'react';
import useFetch from '../hooks/useFetch';

const UNHCR_URL =
  'https://api.unhcr.org/population/v1/population/?limit=20&yearFrom=2023&yearTo=2023&page=1&columns%5B%5D=refugees&columns%5B%5D=asylumSeekers&columns%5B%5D=idps&columns%5B%5D=stateless&columns%5B%5D=ooc';

function fmtPop(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return String(n);
}

function crisisLevel(total) {
  if (total >= 1_000_000) return { label: 'Crisis', cls: 'risk-critical' };
  if (total >= 500_000) return { label: 'High', cls: 'risk-high' };
  if (total >= 100_000) return { label: 'Elevated', cls: 'risk-elevated' };
  return { label: 'Normal', cls: 'risk-normal' };
}

export default function DisplacementPanel() {
  const [tab, setTab] = useState('origin');

  const { data, error, loading, lastUpdated } = useFetch(UNHCR_URL, {
    transform: (json) => {
      const items = json?.items || json?.data || [];
      if (!Array.isArray(items)) return { totals: {}, countries: [] };
      let totalRef = 0, totalAsylum = 0, totalIdp = 0, totalStateless = 0;
      const byCountry = {};
      for (const row of items) {
        const key = tab === 'origin'
          ? (row.country_of_origin || row.coo || 'Unknown')
          : (row.country_of_asylum || row.coa || 'Unknown');
        const name = tab === 'origin'
          ? (row.country_of_origin_en || row.coo_name || key)
          : (row.country_of_asylum_en || row.coa_name || key);
        const ref = Number(row.refugees || 0);
        const asy = Number(row.asylumSeekers || row.asylum_seekers || 0);
        const idp = Number(row.idps || 0);
        const stateless = Number(row.stateless || 0);
        totalRef += ref; totalAsylum += asy; totalIdp += idp; totalStateless += stateless;
        if (!byCountry[key]) byCountry[key] = { name, refugees: 0, asylum: 0, idps: 0, stateless: 0 };
        byCountry[key].refugees += ref;
        byCountry[key].asylum += asy;
        byCountry[key].idps += idp;
        byCountry[key].stateless += stateless;
      }
      const countries = Object.values(byCountry)
        .map((c) => ({ ...c, total: c.refugees + c.asylum + c.idps + c.stateless }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 12);
      return {
        totals: { refugees: totalRef, asylum: totalAsylum, idps: totalIdp, stateless: totalStateless, total: totalRef + totalAsylum + totalIdp + totalStateless },
        countries,
      };
    },
    interval: 30 * 60 * 1000,
  });

  return (
    <div className="live-panel displacement-panel">
      <div className="panel-header">
        <h3><span className="pulse orange" /> Global Displacement (UNHCR)</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading displacement data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.totals.total > 0 && (
        <>
          <div className="disp-stats">
            <span>🏠 Refugees: <strong>{fmtPop(data.totals.refugees)}</strong></span>
            <span>📋 Asylum: <strong>{fmtPop(data.totals.asylum)}</strong></span>
            <span>🏕️ IDPs: <strong>{fmtPop(data.totals.idps)}</strong></span>
            <span>📊 Total: <strong>{fmtPop(data.totals.total)}</strong></span>
          </div>
          <div className="disp-tabs">
            <button className={tab === 'origin' ? 'active' : ''} onClick={() => setTab('origin')}>By Origin</button>
            <button className={tab === 'asylum' ? 'active' : ''} onClick={() => setTab('asylum')}>By Host</button>
          </div>
          <div className="disp-list">
            {data.countries.map((c) => {
              const lvl = crisisLevel(c.total);
              return (
                <div key={c.name} className="disp-row">
                  <span className="disp-name">{c.name}</span>
                  <span className="disp-count">{fmtPop(c.total)}</span>
                  <span className={`risk-badge-sm ${lvl.cls}`}>{lvl.label}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
      {data && data.totals.total === 0 && (
        <p className="panel-status">No displacement data available for current period.</p>
      )}
      <p className="disclaimer">Source: UNHCR Population Statistics API.</p>
    </div>
  );
}
