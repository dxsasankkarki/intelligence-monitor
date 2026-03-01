import useFetch from '../hooks/useFetch';

const STABLE_IDS = 'tether,usd-coin,dai,first-digital-usd,ethena-usde,frax,true-usd';
const CG_URL = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${STABLE_IDS}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`;

function pegStatus(price) {
  const dev = Math.abs(price - 1) * 100;
  if (dev <= 0.1) return { label: 'ON PEG', cls: 'peg-ok' };
  if (dev <= 0.5) return { label: 'SLIGHT DEPEG', cls: 'peg-warn' };
  return { label: 'DEPEG', cls: 'peg-danger' };
}

function fmtB(n) {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(0)}M`;
  return `$${n?.toLocaleString() ?? 0}`;
}

export default function StablecoinHealth() {
  const { data, error, loading, lastUpdated } = useFetch(CG_URL, {
    transform: (json) => {
      const coins = json.map((c) => {
        const peg = pegStatus(c.current_price);
        return {
          id: c.id,
          symbol: c.symbol.toUpperCase(),
          image: c.image,
          price: c.current_price,
          deviation: ((c.current_price - 1) * 100).toFixed(3),
          pegLabel: peg.label,
          pegCls: peg.cls,
          marketCap: c.market_cap,
          volume24h: c.total_volume,
          change24h: c.price_change_percentage_24h,
        };
      });
      const depegged = coins.filter((c) => c.pegCls === 'peg-danger').length;
      const health = depegged === 0 ? 'HEALTHY' : depegged <= 1 ? 'CAUTION' : 'WARNING';
      return {
        coins,
        totalCap: coins.reduce((s, c) => s + c.marketCap, 0),
        totalVol: coins.reduce((s, c) => s + c.volume24h, 0),
        health,
        depegged,
      };
    },
    interval: 3 * 60 * 1000,
  });

  const healthColor = { HEALTHY: '#22c55e', CAUTION: '#eab308', WARNING: '#ef4444' };

  return (
    <div className="live-panel stable-panel">
      <div className="panel-header">
        <h3><span className="pulse cyan" /> Stablecoin Peg Health</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading stablecoin data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <>
          <div className="stable-summary">
            <span className="stable-health" style={{ color: healthColor[data.health] }}>
              ● {data.health}
            </span>
            <span>Cap: {fmtB(data.totalCap)}</span>
            <span>24h Vol: {fmtB(data.totalVol)}</span>
          </div>
          <div className="stable-grid">
            {data.coins.map((c) => (
              <div key={c.id} className="stable-row">
                <div className="stable-coin">
                  <img src={c.image} alt={c.symbol} width="18" height="18" />
                  <strong>{c.symbol}</strong>
                  <span className="stable-price">${c.price.toFixed(4)}</span>
                </div>
                <div className="stable-meta">
                  <span className={`peg-badge ${c.pegCls}`}>{c.pegLabel}</span>
                  <span className="stable-dev">{c.deviation > 0 ? '+' : ''}{c.deviation}%</span>
                  <span className={c.change24h >= 0 ? 'up' : 'down'}>
                    {c.change24h?.toFixed(2) ?? '—'}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">Source: CoinGecko free API.</p>
    </div>
  );
}
