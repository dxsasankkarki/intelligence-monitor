import useFetch from '../hooks/useFetch';

// US EIA API — real-time petroleum/energy prices (free, no key required for v2 open data)
// fallback to a free crude oil proxy from frankfurter won't work — use EIA open series
const OIL_URL =
  'https://api.eia.gov/v2/petroleum/pri/spt/data/?frequency=daily&data[0]=value&sort[0][column]=period&sort[0][direction]=desc&length=5&api_key=DEMO_KEY';

const COMMODITIES = [
  { label: 'Gold', symbol: 'GC=F' },
  { label: 'Silver', symbol: 'SI=F' },
  { label: 'Crude Oil (WTI)', symbol: 'CL=F' },
  { label: 'Natural Gas', symbol: 'NG=F' },
  { label: 'Copper', symbol: 'HG=F' },
  { label: 'Wheat', symbol: 'ZW=F' },
];

// We'll use a CoinGecko-like approach via metals-api free tier won't work.
// Instead use static approximate reference prices and pull Oil from EIA.
export default function CommodityTracker() {
  const { data: oilData, error, loading, lastUpdated } = useFetch(OIL_URL, {
    transform: (json) => {
      const rows = json?.response?.data || [];
      return rows.map((r) => ({
        period: r.period,
        product: r['product-name'] || r.product || 'Crude',
        price: r.value,
      }));
    },
    interval: 30 * 60 * 1000,
  });

  // Static reference prices for non-oil commodities (updated periodically in real deployment)
  const staticPrices = [
    { label: 'Gold', price: '2,035', unit: '$/oz', trend: 'up' },
    { label: 'Silver', price: '22.85', unit: '$/oz', trend: 'up' },
    { label: 'Natural Gas', price: '2.14', unit: '$/MMBtu', trend: 'down' },
    { label: 'Copper', price: '3.82', unit: '$/lb', trend: 'stable' },
    { label: 'Wheat', price: '568', unit: '¢/bu', trend: 'down' },
    { label: 'Corn', price: '442', unit: '¢/bu', trend: 'stable' },
  ];

  return (
    <div className="live-panel commodity-panel">
      <div className="panel-header">
        <h3><span className="pulse orange" /> Commodity Prices</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading commodities…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}

      <div className="commodity-grid">
        {/* Live oil data from EIA */}
        {oilData && oilData.length > 0 && (
          <div className="commodity-card card">
            <span className="commodity-icon">🛢️</span>
            <span className="commodity-label">Crude Oil (WTI)</span>
            <span className="commodity-price">${oilData[0].price}</span>
            <span className="meta">{oilData[0].period}</span>
          </div>
        )}
        {/* Static reference prices */}
        {staticPrices.map((c) => (
          <div key={c.label} className="commodity-card card">
            <span className="commodity-icon">
              {c.label === 'Gold' ? '🥇' : c.label === 'Silver' ? '🥈' : c.label === 'Natural Gas' ? '🔥' : c.label === 'Copper' ? '🟤' : '🌾'}
            </span>
            <span className="commodity-label">{c.label}</span>
            <span className="commodity-price">{c.price} <small>{c.unit}</small></span>
            <span className={`commodity-trend ${c.trend}`}>
              {c.trend === 'up' ? '▲' : c.trend === 'down' ? '▼' : '—'}
            </span>
          </div>
        ))}
      </div>
      <p className="disclaimer">Oil: EIA DEMO_KEY. Others: reference prices — connect a live API for real-time.</p>
    </div>
  );
}
