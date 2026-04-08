import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, SlidersHorizontal, RefreshCw, Wifi } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import EventCard, { EventCardSkeleton } from '../components/events/EventCard';
import useEventPolling from '../hooks/useEventPolling';
import { eventsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['all','technical','cultural','sports','workshop','seminar','hackathon','other'];
const SORTS = [
  { value: '-createdAt', label: 'Newly Added' },
  { value: '-date',      label: 'Soonest First' },
  { value: 'date',       label: 'Oldest First' },
];

const EventsPage = () => {
  const [events,      setEvents]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const [newBadge,    setNewBadge]    = useState(false); // "New events" indicator
  const [search,      setSearch]      = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category,    setCategory]    = useState('all');
  const [sort,        setSort]        = useState('-createdAt');
  const [page,        setPage]        = useState(1);
  const [pagination,  setPagination]  = useState({});
  const isFirstLoad = useRef(true);

  // ── Fetch events ───────────────────────────────────────────
  const fetchEvents = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await eventsAPI.getAll({ page, limit: 12, category, search, sort });
      setEvents(res.data.data);
      setPagination(res.data.pagination);
      setNewBadge(false);
    } catch {
      if (!silent) toast.error('Failed to load events');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, category, search, sort]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  // ── Debounced search ──────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  // ── Live polling — organizer changes → reflect here ───────
  const handlePollRefresh = useCallback(() => {
    if (isFirstLoad.current) { isFirstLoad.current = false; return; }
    // Show a "new events available" badge instead of a jarring reload
    setNewBadge(true);
  }, []);

  useEventPolling(handlePollRefresh, 10000); // check every 10 s

  const handleRefreshNow = () => {
    fetchEvents({ silent: true });
    toast.success('Events refreshed!', { icon: '🔄' });
  };

  const handleCategory = (cat) => { setCategory(cat); setPage(1); };

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />

      {/* Header */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 24px 32px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
            <div>
              <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 40, color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                Discover Events
              </h1>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 16, color: 'var(--text-secondary)', margin: 0 }}>
                {pagination.total ? `${pagination.total} events available on campus` : 'Browse all upcoming campus events'}
              </p>
            </div>

            {/* Live indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 20 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 6px #4ade80', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, fontWeight: 600, color: '#4ade80' }}>Live</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleRefreshNow}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}
              >
                <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
                Refresh
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* "New events available" banner */}
        <AnimatePresence>
          {newBadge && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              onClick={handleRefreshNow}
              style={{
                marginTop: 16, padding: '12px 20px', borderRadius: 12, cursor: 'pointer',
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(34,211,238,0.1))',
                border: '1px solid rgba(99,102,241,0.4)',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <Wifi size={16} color="#818cf8" />
              <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, color: '#818cf8' }}>
                New or updated events available — click to refresh
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search + Sort */}
        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-glass"
              placeholder="Search events, venues, tags…"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              style={{ paddingLeft: 42 }}
            />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); setSearch(''); }} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={14} />
              </button>
            )}
          </div>
          <div style={{ position: 'relative' }}>
            <SlidersHorizontal size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <select
              className="input-glass"
              value={sort}
              onChange={e => { setSort(e.target.value); setPage(1); }}
              style={{ paddingLeft: 34, paddingRight: 16, cursor: 'pointer', minWidth: 160 }}
            >
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {/* Category pills */}
        <div style={{ display: 'flex', gap: 8, marginTop: 20, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => handleCategory(cat)}
              style={{
                padding: '7px 16px', borderRadius: 20, cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13,
                textTransform: 'capitalize',
                background: category === cat ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'var(--glass-bg)',
                border: category === cat ? 'none' : '1px solid var(--glass-border)',
                color: category === cat ? 'white' : 'var(--text-secondary)',
                boxShadow: category === cat ? '0 4px 15px rgba(99,102,241,0.4)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {cat === 'all' ? 'All Events' : cat}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px 80px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {Array.from({ length: 9 }).map((_, i) => <EventCardSkeleton key={i} />)}
          </div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '80px 40px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20 }}
          >
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 22, color: 'var(--text-primary)', margin: '0 0 10px' }}>No events found</h3>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: 'var(--text-secondary)' }}>
              {search ? 'Try a different search term' : 'No events in this category yet'}
            </p>
          </motion.div>
        ) : (
          <>
            <motion.div
              layout
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}
            >
              <AnimatePresence mode="popLayout">
                {events.map((event, i) => (
                  <EventCard key={event._id} event={event} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48 }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost" style={{ padding: '8px 20px', opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}>
                  ← Previous
                </button>
                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} style={{ width: 40, height: 40, borderRadius: 10, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, background: page === p ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'var(--glass-bg)', border: page === p ? 'none' : '1px solid var(--glass-border)', color: page === p ? 'white' : 'var(--text-secondary)' }}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="btn-ghost" style={{ padding: '8px 20px', opacity: page === pagination.pages ? 0.4 : 1, cursor: page === pagination.pages ? 'not-allowed' : 'pointer' }}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes pulse { 0%,100%{opacity:1}50%{opacity:.4} }`}</style>
    </div>
  );
};

export default EventsPage;
