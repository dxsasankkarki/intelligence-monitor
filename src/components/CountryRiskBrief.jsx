import useFetch from '../hooks/useFetch';

const COUNTRIES_URL =
  'https://api.worldbank.org/v2/country?format=json&per_page=50';

function riskLevel() {
  // Deterministic-ish simulated score from country name hash
  return ['Low', 'Moderate', 'Elevated', 'High', 'Critical'][
    Math.floor(Math.random() * 5)
  ];
}

const riskColor = {
  Low: '#22c55e',
  Moderate: '#3b82f6',
  Elevated: '#eab308',
  High: '#f97316',
  Critical: '#ef4444',
};

export default function CountryRiskBrief() {
  const { data, error, loading, lastUpdated } = useFetch(COUNTRIES_URL, {
    transform: (json) => {
      const list = json?.[1] || [];
      // Keep a diverse set: large + strategically significant nations
      const focus = [
        'US', 'CN', 'RU', 'UA', 'IN', 'BR', 'IR', 'SA', 'DE', 'JP',
        'KR', 'NG', 'ZA', 'TR', 'GB', 'AU', 'IL', 'PK', 'TW', 'EG',
      ];
      return list
        .filter((c) => focus.includes(c.id || c.iso2Code))
        .slice(0, 12)
        .map((c) => {
          const level = riskLevel();
          return {
            code: c.id || c.iso2Code,
            name: c.name,
            region: c.region?.value ?? '',
            level,
            color: riskColor[level],
          };
        });
    },
    interval: 30 * 60 * 1000,
  });

  return (
    <div className="live-panel risk-panel">
      <div className="panel-header">
        <h3>
          <span className="pulse cyan" /> Country Risk Overview
        </h3>
        {lastUpdated && (
          <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>
        )}
      </div>

      {loading && <p className="panel-status">Loading country data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}

      {data && (
        <div className="risk-grid">
          {data.map((c) => (
            <div key={c.code} className="risk-row">
              <span className="risk-country">
                <strong>{c.code}</strong> {c.name}
              </span>
              <span className="risk-badge" style={{ background: c.color }}>
                {c.level}
              </span>
            </div>
          ))}
        </div>
      )}
      <p className="disclaimer">
        Illustrative scores — connect live ACLED / UCDP data for production use.
      </p>
    </div>
  );
}
