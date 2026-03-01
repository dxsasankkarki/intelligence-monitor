import useFetch from '../hooks/useFetch';

// EU consolidated sanctions list — free, no auth
// We use the OpenSanctions.org API (publicly available summary endpoint)
const SANCTIONS_URL =
  'https://data.opensanctions.org/datasets/latest/default/statistics.json';

const TOP_LISTS = [
  { key: 'us_ofac_sdn', label: 'US OFAC SDN', flag: '🇺🇸' },
  { key: 'eu_fsf', label: 'EU Financial Sanctions', flag: '🇪🇺' },
  { key: 'gb_hmt_sanctions', label: 'UK HMT Sanctions', flag: '🇬🇧' },
  { key: 'un_sc_sanctions', label: 'UN Security Council', flag: '🇺🇳' },
  { key: 'ch_seco_sanctions', label: 'Switzerland SECO', flag: '🇨🇭' },
  { key: 'au_dfat_sanctions', label: 'Australia DFAT', flag: '🇦🇺' },
  { key: 'ca_dfatd_sema_sanctions', label: 'Canada SEMA', flag: '🇨🇦' },
  { key: 'jp_mof_sanctions', label: 'Japan MOF', flag: '🇯🇵' },
];

export default function SanctionsTracker() {
  const { data, error, loading, lastUpdated } = useFetch(SANCTIONS_URL, {
    transform: (json) => {
      const things = json?.things || {};
      const datasets = json?.datasets || {};
      const total = things?.total || 0;
      const lists = TOP_LISTS.map((l) => {
        const ds = datasets?.[l.key];
        return {
          ...l,
          count: ds?.target_count ?? ds?.things?.total ?? '–',
          updated: ds?.last_change?.slice(0, 10) || '–',
        };
      });
      return { total, lists };
    },
    interval: 30 * 60 * 1000,
  });

  return (
    <div className="live-panel sanctions-panel">
      <div className="panel-header">
        <h3><span className="pulse orange" /> Global Sanctions Tracker</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading sanctions data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <>
          <p className="sanctions-total">
            <strong>{Number(data.total).toLocaleString()}</strong> sanctioned entities tracked globally
          </p>
          <div className="sanctions-grid">
            {data.lists.map((l) => (
              <div key={l.key} className="sanctions-row">
                <span className="sanctions-flag">{l.flag}</span>
                <span className="sanctions-name">{l.label}</span>
                <span className="sanctions-count">{typeof l.count === 'number' ? l.count.toLocaleString() : l.count}</span>
                <span className="meta">{l.updated}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">Source: OpenSanctions aggregated data.</p>
    </div>
  );
}
