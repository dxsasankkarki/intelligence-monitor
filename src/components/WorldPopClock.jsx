import { useState, useEffect } from 'react';

// World population estimated from US Census Bureau IDB midyear 2024 baseline + growth rate
const BASE_POP = 8_118_000_000; // ~Jan 2025 estimate
const GROWTH_PER_SEC = 2.5; // ~2.5 people/sec ≈ 78 M/year
const BASE_TS = new Date('2025-01-01T00:00:00Z').getTime();

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function WorldPopClock() {
  const [pop, setPop] = useState(() => {
    const elapsed = (Date.now() - BASE_TS) / 1000;
    return Math.round(BASE_POP + elapsed * GROWTH_PER_SEC);
  });

  useEffect(() => {
    const id = setInterval(() => {
      const elapsed = (Date.now() - BASE_TS) / 1000;
      setPop(Math.round(BASE_POP + elapsed * GROWTH_PER_SEC));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayElapsed = (Date.now() - todayStart.getTime()) / 1000;
  const birthsToday = Math.round(todayElapsed * 4.3); // ~385 k births/day
  const deathsToday = Math.round(todayElapsed * 1.8); // ~163 k deaths/day

  return (
    <div className="live-panel pop-panel">
      <div className="panel-header">
        <h3><span className="pulse green" /> World Population Clock</h3>
      </div>
      <div className="pop-display">
        <span className="pop-number">{fmt(pop)}</span>
      </div>
      <div className="pop-stats">
        <div className="pop-stat">
          <span className="pop-stat-val up">+{fmt(birthsToday)}</span>
          <span className="pop-stat-label">Births today</span>
        </div>
        <div className="pop-stat">
          <span className="pop-stat-val down">-{fmt(deathsToday)}</span>
          <span className="pop-stat-label">Deaths today</span>
        </div>
        <div className="pop-stat">
          <span className="pop-stat-val">+{fmt(birthsToday - deathsToday)}</span>
          <span className="pop-stat-label">Net growth today</span>
        </div>
      </div>
      <p className="disclaimer">Estimate based on US Census Bureau IDB midyear growth rates.</p>
    </div>
  );
}
