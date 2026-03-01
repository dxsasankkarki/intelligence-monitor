import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Generic polling fetch hook.
 * @param {string} url
 * @param {object} opts
 * @param {function} opts.transform  – map raw JSON to the shape you want
 * @param {number}   opts.interval   – ms between refreshes (0 = once)
 */
export default function useFetch(url, { transform = (d) => d, interval = 0 } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const load = useCallback(async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      const json = await res.json();
      setData(transformRef.current(json));
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    let id;
    load();
    if (interval > 0) id = setInterval(load, interval);
    return () => clearInterval(id);
  }, [load, interval]);

  return { data, error, loading, lastUpdated, refetch: load };
}
