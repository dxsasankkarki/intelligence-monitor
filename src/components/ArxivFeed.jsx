import { useState, useEffect, useCallback } from 'react';

// arXiv API — latest AI/ML papers (free, no key, returns Atom XML)
const ARXIV_URL =
  'https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=10';

function parseArxiv(xml) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const entries = doc.querySelectorAll('entry');
    return Array.from(entries).map((e) => ({
      title: e.querySelector('title')?.textContent?.replace(/\n/g, ' ').trim() || '',
      authors: Array.from(e.querySelectorAll('author name'))
        .slice(0, 3)
        .map((n) => n.textContent)
        .join(', '),
      published: e.querySelector('published')?.textContent?.slice(0, 10) || '',
      url: e.querySelector('id')?.textContent || '',
    }));
  } catch {
    return [];
  }
}

function useArxiv() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(ARXIV_URL);
      if (!res.ok) throw new Error(`${res.status}`);
      const text = await res.text();
      setData(parseArxiv(text));
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 30 * 60 * 1000);
    return () => clearInterval(id);
  }, [load]);

  return { data, error, loading, lastUpdated };
}

export default function ArxivFeed() {
  const { data, error, loading, lastUpdated } = useArxiv();

  return (
    <div className="live-panel arxiv-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> Latest AI/ML Research</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading arXiv papers…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length > 0 && (
        <ul className="arxiv-list">
          {data.map((p) => (
            <li key={p.url} className="arxiv-item">
              <a href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a>
              <span className="arxiv-authors">{p.authors}</span>
              <span className="meta">{p.published}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: arXiv.org cs.AI + cs.LG.</p>
    </div>
  );
}
