import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LS_KEY = 'wm_incidents';

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
}
function saveLocal(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

const CATEGORIES = ['conflict', 'cyber', 'natural-disaster', 'infrastructure', 'political', 'health', 'economic', 'general'];
const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'];

const sevColor = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#3b82f6', info: '#94a3b8' };

export default function IncidentLog() {
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState({ title: '', category: 'general', severity: 'info', description: '', location: '', source_url: '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load
  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('incidents').select('*').order('created_at', { ascending: false }).limit(50);
      setIncidents(data || []);
    } else {
      setIncidents(loadLocal());
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Add
  const addIncident = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const record = { ...form, created_at: new Date().toISOString(), id: crypto.randomUUID() };
    if (isSupabaseConfigured) {
      const { id, ...rest } = record;
      await supabase.from('incidents').insert(rest);
    } else {
      const updated = [record, ...loadLocal()].slice(0, 100);
      saveLocal(updated);
    }
    setForm({ title: '', category: 'general', severity: 'info', description: '', location: '', source_url: '' });
    setShowForm(false);
    load();
  };

  // Delete
  const remove = async (id) => {
    if (isSupabaseConfigured) {
      await supabase.from('incidents').delete().eq('id', id);
    } else {
      saveLocal(loadLocal().filter((i) => i.id !== id));
    }
    load();
  };

  return (
    <div className="live-panel incident-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Incident Log {isSupabaseConfigured ? '(Supabase)' : '(Local)'}</h3>
        <button className="btn-sm primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Log Incident'}
        </button>
      </div>

      {showForm && (
        <form className="incident-form" onSubmit={addIncident}>
          <input placeholder="Incident title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="form-row">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <input placeholder="Location (optional)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <input placeholder="Source URL (optional)" value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} />
          <textarea placeholder="Description (optional)" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className="btn-sm primary">Save Incident</button>
        </form>
      )}

      {loading && <p className="panel-status">Loading incidents…</p>}

      {!loading && incidents.length === 0 && (
        <p className="panel-status">No incidents logged yet. Click "+ Log Incident" to start tracking.</p>
      )}

      {incidents.length > 0 && (
        <div className="incident-list">
          {incidents.map((inc) => (
            <div key={inc.id} className="incident-row">
              <span className="inc-sev" style={{ background: sevColor[inc.severity] }}>{inc.severity}</span>
              <div className="inc-body">
                <strong>{inc.title}</strong>
                {inc.location && <span className="inc-loc">📍 {inc.location}</span>}
                {inc.description && <p className="inc-desc">{inc.description}</p>}
                <span className="meta">{inc.category} · {new Date(inc.created_at).toLocaleString()}</span>
              </div>
              <button className="inc-del" onClick={() => remove(inc.id)} aria-label="Delete">🗑️</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
