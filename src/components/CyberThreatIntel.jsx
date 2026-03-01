import useFetch from '../hooks/useFetch';

// CISA Known Exploited Vulnerabilities — free, no auth
const CISA_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - Date.now();
  const d = Math.ceil(diff / 86400000);
  if (d < 0) return `${Math.abs(d)}d overdue`;
  if (d === 0) return 'today';
  return `${d}d left`;
}

function urgencyColor(dateStr) {
  const diff = new Date(dateStr) - Date.now();
  const d = Math.ceil(diff / 86400000);
  if (d <= 0) return '#ef4444';
  if (d <= 7) return '#f97316';
  if (d <= 30) return '#eab308';
  return '#22c55e';
}

export default function CyberThreatIntel() {
  const { data, error, loading, lastUpdated } = useFetch(CISA_URL, {
    transform: (json) => {
      const vulns = json?.vulnerabilities || [];
      // Most recently added at the end, reverse for newest first
      const sorted = [...vulns].sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
      const recent = sorted.slice(0, 15).map((v) => ({
        cve: v.cveID,
        vendor: v.vendorProject,
        product: v.product,
        name: v.vulnerabilityName,
        dateAdded: v.dateAdded,
        dueDate: v.dueDate,
        action: v.requiredAction,
        ransomware: v.knownRansomwareCampaignUse === 'Known',
      }));
      return {
        total: vulns.length,
        recent,
        ransomwareCount: vulns.filter((v) => v.knownRansomwareCampaignUse === 'Known').length,
      };
    },
    interval: 30 * 60 * 1000,
  });

  return (
    <div className="live-panel cyber-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Cyber Threat Intelligence (CISA KEV)</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading vulnerability data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <>
          <div className="cyber-summary">
            <span>🛡️ Total KEVs: <strong>{data.total}</strong></span>
            <span>💀 Ransomware-linked: <strong className="text-red">{data.ransomwareCount}</strong></span>
          </div>
          <div className="cyber-list">
            {data.recent.map((v) => (
              <div key={v.cve} className="cyber-row">
                <div className="cyber-cve-head">
                  <a href={`https://nvd.nist.gov/vuln/detail/${v.cve}`} target="_blank" rel="noopener noreferrer" className="cve-link">
                    {v.cve}
                  </a>
                  {v.ransomware && <span className="ransomware-badge">🔴 Ransomware</span>}
                  <span className="cyber-deadline" style={{ color: urgencyColor(v.dueDate) }}>
                    ⏰ {daysUntil(v.dueDate)}
                  </span>
                </div>
                <p className="cyber-vuln-name">{v.name}</p>
                <span className="meta">{v.vendor} / {v.product} · Added {v.dateAdded}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">Source: CISA Known Exploited Vulnerabilities Catalog.</p>
    </div>
  );
}
