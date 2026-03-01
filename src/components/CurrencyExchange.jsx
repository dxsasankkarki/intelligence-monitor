import useFetch from '../hooks/useFetch';

// Frankfurter API — free, no auth, ECB data
const BASE = 'USD';
const TARGETS = 'EUR,GBP,JPY,CNY,CHF,AUD,CAD,INR,BRL,RUB,KRW,MXN,ZAR,SGD,HKD,TRY';
const FX_URL = `https://api.frankfurter.dev/v1/latest?base=${BASE}&symbols=${TARGETS}`;

function fmtRate(r) {
  if (r >= 100) return r.toFixed(1);
  if (r >= 1) return r.toFixed(3);
  return r.toFixed(4);
}

const FLAG = {
  EUR: '🇪🇺', GBP: '🇬🇧', JPY: '🇯🇵', CNY: '🇨🇳', CHF: '🇨🇭', AUD: '🇦🇺',
  CAD: '🇨🇦', INR: '🇮🇳', BRL: '🇧🇷', RUB: '🇷🇺', KRW: '🇰🇷', MXN: '🇲🇽',
  ZAR: '🇿🇦', SGD: '🇸🇬', HKD: '🇭🇰', TRY: '🇹🇷',
};

export default function CurrencyExchange() {
  const { data, error, loading, lastUpdated } = useFetch(FX_URL, {
    transform: (json) => {
      const rates = json?.rates || {};
      return Object.entries(rates).map(([code, rate]) => ({
        code,
        rate,
        flag: FLAG[code] || '💱',
      }));
    },
    interval: 15 * 60 * 1000,
  });

  return (
    <div className="live-panel fx-panel">
      <div className="panel-header">
        <h3><span className="pulse green" /> Currency Exchange (USD)</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading exchange rates…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <div className="fx-grid">
          {data.map((fx) => (
            <div key={fx.code} className="fx-card">
              <span className="fx-flag">{fx.flag}</span>
              <span className="fx-code">{fx.code}</span>
              <span className="fx-rate">{fmtRate(fx.rate)}</span>
            </div>
          ))}
        </div>
      )}
      <p className="disclaimer">Source: Frankfurter API (ECB reference rates).</p>
    </div>
  );
}
