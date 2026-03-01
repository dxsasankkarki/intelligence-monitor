import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LS_KEY = 'wm_bookmarks';

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
}
function saveLocal(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export default function BookmarkPanel() {
  const [bookmarks, setBookmarks] = useState([]);
  const [form, setForm] = useState({ title: '', url: '', source: '', notes: '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('bookmarks').select('*').order('created_at', { ascending: false }).limit(50);
      setBookmarks(data || []);
    } else {
      setBookmarks(loadLocal());
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addBookmark = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const record = { ...form, created_at: new Date().toISOString(), id: crypto.randomUUID() };
    if (isSupabaseConfigured) {
      const { id, ...rest } = record;
      await supabase.from('bookmarks').insert(rest);
    } else {
      saveLocal([record, ...loadLocal()].slice(0, 200));
    }
    setForm({ title: '', url: '', source: '', notes: '' });
    setShowForm(false);
    load();
  };

  const remove = async (id) => {
    if (isSupabaseConfigured) {
      await supabase.from('bookmarks').delete().eq('id', id);
    } else {
      saveLocal(loadLocal().filter((b) => b.id !== id));
    }
    load();
  };

  return (
    <div className="live-panel bookmark-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> Bookmarks {isSupabaseConfigured ? '(Supabase)' : '(Local)'}</h3>
        <button className="btn-sm primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Save Intel'}
        </button>
      </div>

      {showForm && (
        <form className="incident-form" onSubmit={addBookmark}>
          <input placeholder="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input placeholder="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <input placeholder="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
          <textarea placeholder="Notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button type="submit" className="btn-sm primary">Save</button>
        </form>
      )}

      {loading && <p className="panel-status">Loading bookmarks…</p>}

      {!loading && bookmarks.length === 0 && (
        <p className="panel-status">No bookmarks saved. Click "+ Save Intel" to bookmark articles and signals.</p>
      )}

      {bookmarks.length > 0 && (
        <div className="bookmark-list">
          {bookmarks.map((bm) => (
            <div key={bm.id} className="bookmark-row">
              <div className="bm-body">
                {bm.url ? (
                  <a href={bm.url} target="_blank" rel="noopener noreferrer">{bm.title}</a>
                ) : (
                  <strong>{bm.title}</strong>
                )}
                {bm.source && <span className="bm-source">{bm.source}</span>}
                {bm.notes && <p className="bm-notes">{bm.notes}</p>}
                <span className="meta">{new Date(bm.created_at).toLocaleString()}</span>
              </div>
              <button className="inc-del" onClick={() => remove(bm.id)} aria-label="Remove">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
