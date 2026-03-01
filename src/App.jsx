import { useState } from 'react';
import './App.css';

// ─── Layout components ───
import WMHeader from './components/WMHeader';
import WorldMap from './components/WorldMap';
import Panel from './components/Panel';

// ─── Breaking news ───
import BreakingNewsBanner from './components/BreakingNewsBanner';

// ─── Panels (alphabetical) ───
import AirlineVisualTracker from './components/AirlineVisualTracker';
import AirQualityIndex from './components/AirQualityIndex';
import ArxivFeed from './components/ArxivFeed';
import AviationTracker from './components/AviationTracker';
import BookmarkPanel from './components/BookmarkPanel';
import ClimatePanel from './components/ClimatePanel';
import CommodityTracker from './components/CommodityTracker';
import CountryRiskBrief from './components/CountryRiskBrief';
import CurrencyExchange from './components/CurrencyExchange';
import CyberThreatIntel from './components/CyberThreatIntel';
import DisplacementPanel from './components/DisplacementPanel';
import FearGreedGauge from './components/FearGreedGauge';
import GdeltEventFeed from './components/GdeltEventFeed';
import GitHubTrending from './components/GitHubTrending';
import GlobalHealthPanel from './components/GlobalHealthPanel';
import IncidentLog from './components/IncidentLog';
import InternetOutages from './components/InternetOutages';
import ISSTracker from './components/ISSTracker';
import LiveCryptoTicker from './components/LiveCryptoTicker';
import LiveEarthquakes from './components/LiveEarthquakes';
import LiveNaturalEvents from './components/LiveNaturalEvents';
import LiveNewsFeed from './components/LiveNewsFeed';
import NuclearMonitor from './components/NuclearMonitor';
import PredictionMarkets from './components/PredictionMarkets';
import SanctionsTracker from './components/SanctionsTracker';
import SatelliteFiresPanel from './components/SatelliteFiresPanel';
import SecurityAdvisories from './components/SecurityAdvisories';
import SevereWeatherAlerts from './components/SevereWeatherAlerts';
import SpaceWeather from './components/SpaceWeather';
import StablecoinHealth from './components/StablecoinHealth';
import StrategicPosture from './components/StrategicPosture';
import TideMonitor from './components/TideMonitor';
import WaterLevelMonitor from './components/WaterLevelMonitor';
import WikiTrending from './components/WikiTrending';
import WorldPopClock from './components/WorldPopClock';

/*
 * ──────────────────────────────────────────────────────────
 * World Monitor — React implementation
 * Layout: Header → BreakingBanner → Map → Panels Grid
 * Faithful to https://github.com/koala73/worldmonitor
 * ──────────────────────────────────────────────────────────
 */
function App() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="app">
      {/* ── Header bar (variant switcher, logo, clock, search) ── */}
      <WMHeader onSearch={setSearchTerm} activeVariant="full" />

      {/* ── Breaking news ticker ── */}
      <BreakingNewsBanner />

      {/* ── Interactive world map with data layers ── */}
      <WorldMap height={340} />

      {/* ── Panels grid — auto-fill responsive like WM ── */}
      <div className="panels-grid">
        {/* Live Intelligence */}
        <LiveNewsFeed />
        <GdeltEventFeed />
        <WorldPopClock />

        {/* Strategic & Military */}
        <StrategicPosture />
        <AviationTracker />
        <AirlineVisualTracker />
        <SatelliteFiresPanel />
        <NuclearMonitor />

        {/* Earthquakes & Natural Events */}
        <LiveEarthquakes />
        <LiveNaturalEvents />

        {/* Markets & Economy */}
        <LiveCryptoTicker />
        <FearGreedGauge />
        <StablecoinHealth />
        <CurrencyExchange />
        <CommodityTracker />
        <PredictionMarkets />

        {/* Country & Climate */}
        <CountryRiskBrief />
        <ClimatePanel />
        <SanctionsTracker />

        {/* Cyber & Infrastructure */}
        <CyberThreatIntel />
        <InternetOutages />

        {/* Space & Science */}
        <SpaceWeather />
        <ISSTracker />

        {/* Environment & Water */}
        <SevereWeatherAlerts />
        <AirQualityIndex />
        <WaterLevelMonitor />
        <TideMonitor />

        {/* Humanitarian & Health */}
        <DisplacementPanel />
        <SecurityAdvisories />
        <GlobalHealthPanel />

        {/* Tech & Research */}
        <GitHubTrending />
        <WikiTrending />
        <ArxivFeed />

        {/* Operations Center */}
        <IncidentLog />
        <BookmarkPanel />
      </div>

      {/* ── Footer ── */}
      <footer className="wm-footer">
        Based on the open-source <a href="https://github.com/koala73/worldmonitor" target="_blank" rel="noopener noreferrer">World Monitor</a> by Elie Habib · <a href="https://www.gnu.org/licenses/agpl-3.0" target="_blank" rel="noopener noreferrer">AGPL v3</a>
      </footer>
    </div>
  );
}

export default App;
