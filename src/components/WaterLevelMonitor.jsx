import useFetch from '../hooks/useFetch';

// USGS Water Services — real-time gauge data for major US rivers
const SITES = '09380000,07010000,02358000,01463500,11303500,06807000'; // Colorado, Mississippi, Apalachicola, Delaware, San Joaquin, Missouri
const URL = `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=${SITES}&parameterCd=00060,00065&siteStatus=active`;

export default function WaterLevelMonitor() {
  const { data, error, loading, lastUpdated } = useFetch(URL, {
    transform: (json) => {
      const ts = json?.value?.timeSeries || [];
      const sites = {};
      ts.forEach((s) => {
        const name = s.sourceInfo?.siteName || 'Unknown';
        const param = s.variable?.variableName || '';
        const val = s.values?.[0]?.value?.[0]?.value;
        const unit = s.variable?.unit?.unitCode || '';
        if (!sites[name]) sites[name] = { name, params: [] };
        if (val) sites[name].params.push({ param: param.split(',')[0], val, unit });
      });
      return Object.values(sites).slice(0, 6);
    },
    interval: 10 * 60 * 1000,
  });

  return (
    <div className="live-panel water-panel">
      <div className="panel-header">
        <h3><span className="pulse cyan" /> US River Gauges</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading USGS gauges…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length > 0 && (
        <div className="water-grid">
          {data.map((s) => (
            <div key={s.name} className="water-card card">
              <div className="water-name">{s.name.split(',')[0]}</div>
              {s.params.map((p, i) => (
                <div key={i} className="water-reading">
                  <span className="water-val">{Number(p.val).toLocaleString()}</span>
                  <span className="water-unit">{p.unit}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      <p className="disclaimer">Source: USGS National Water Information System.</p>
    </div>
  );
}
