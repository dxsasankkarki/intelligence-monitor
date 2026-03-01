import useFetch from '../hooks/useFetch';

const COINS = 'bitcoin,ethereum,solana,ripple,dogecoin';
const CG_URL = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COINS}&order=market_cap_desc&sparkline=false&price_change_percentage=1h,24h`;

function fmt(n) {
  if (n >= 1) return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return n.toPrecision(4);
}

function changeClass(v) {
  if (v > 0) return 'up';
  if (v < 0) return 'down';
  return '';
}

export default function LiveCryptoTicker() {
  const { data, error, loading, lastUpdated } = useFetch(CG_URL, {
    transform: (json) =>
      json.map((c) => ({
        id: c.id,
        symbol: c.symbol.toUpperCase(),
        name: c.name,
        image: c.image,
        price: c.current_price,
        change1h: c.price_change_percentage_1h_in_currency,
        change24h: c.price_change_percentage_24h_in_currency,
        marketCap: c.market_cap,
      })),
    interval: 2 * 60 * 1000,
  });

  return (
    <div className="live-panel crypto-panel">
      <div className="panel-header">
        <h3>
          <span className="pulse green" /> Crypto Market Pulse
        </h3>
        {lastUpdated && (
          <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>
        )}
      </div>

      {loading && <p className="panel-status">Loading market data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}

      {data && (
        <div className="crypto-grid">
          {data.map((coin) => (
            <div key={coin.id} className="crypto-card card">
              <div className="crypto-head">
                <img src={coin.image} alt={coin.symbol} width="22" height="22" />
                <strong>{coin.symbol}</strong>
              </div>
              <p className="crypto-price">${fmt(coin.price)}</p>
              <div className="crypto-changes">
                <span className={changeClass(coin.change1h)}>
                  1h {coin.change1h?.toFixed(1) ?? '—'}%
                </span>
                <span className={changeClass(coin.change24h)}>
                  24h {coin.change24h?.toFixed(1) ?? '—'}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
