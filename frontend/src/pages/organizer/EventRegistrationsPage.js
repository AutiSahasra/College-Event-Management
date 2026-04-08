import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, Users, Search } from 'lucide-react';
import { format } from 'date-fns';
import Navbar from '../../components/layout/Navbar';
import { registrationsAPI, eventsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const EventRegistrationsPage = () => {
  const { id } = useParams();
  const [registrations, setRegistrations] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      eventsAPI.getOne(id),
      registrationsAPI.getEventRegistrations(id),
    ]).then(([eRes, rRes]) => {
      setEvent(eRes.data.data);
      setRegistrations(rRes.data.data);
    }).catch(() => toast.error('Failed to load registrations'))
      .finally(() => setLoading(false));
  }, [id]);

  const filtered = registrations.filter(r =>
    r.studentId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.studentId?.email?.toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Department', 'Year', 'Registered At', 'Status'];
    const rows = registrations.map(r => [
      r.studentId?.name || '',
      r.studentId?.email || '',
      r.studentId?.department || '',
      r.studentId?.year || '',
      format(new Date(r.createdAt), 'yyyy-MM-dd HH:mm'),
      r.status,
    ]);
    const csv = [headers, ...rows].map(row => row.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event?.title || 'registrations'}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported!');
  };

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px 80px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 36, flexWrap: 'wrap' }}>
          <Link to="/organizer/dashboard">
            <motion.button whileHover={{ scale: 1.05 }} style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
              <ArrowLeft size={16} />
            </motion.button>
          </Link>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, color: 'var(--text-primary)', margin: '0 0 4px' }}>
              Registrations
            </h1>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
              {event?.title}
            </p>
          </div>
          {registrations.length > 0 && (
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={exportCSV} className="btn-ghost" style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <Download size={14} /> Export CSV
            </motion.button>
          )}
        </div>

        {/* Stats row */}
        {event && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
            {[
              { label: 'Total Registered', value: registrations.length, color: '#6366f1' },
              { label: 'Capacity', value: event.capacity, color: '#22d3ee' },
              { label: 'Seats Left', value: event.capacity - event.registeredCount, color: event.capacity - event.registeredCount === 0 ? '#f87171' : '#4ade80' },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 16, padding: '20px 24px' }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 32, color: s.color }}>{s.value}</div>
                <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 20 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input-glass" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 42 }} />
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 24 }}>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 10, marginBottom: 10 }} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '48px 32px', textAlign: 'center' }}>
              <Users size={36} style={{ color: 'var(--text-muted)', marginBottom: 14 }} />
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 8px' }}>
                {search ? 'No results found' : 'No registrations yet'}
              </h3>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)' }}>
                {search ? 'Try a different search' : 'Students will appear here once they register'}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Registered At</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((reg, i) => (
                    <motion.tr key={reg._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>{i + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#22d3ee)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                            {reg.studentId?.name?.charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{reg.studentId?.name}</span>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>{reg.studentId?.email}</td>
                      <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>{reg.studentId?.department || '—'}</td>
                      <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>{reg.studentId?.year || '—'}</td>
                      <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{format(new Date(reg.createdAt), 'MMM d, yyyy HH:mm')}</td>
                      <td>
                        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif', background: reg.status === 'confirmed' ? 'rgba(74,222,128,0.15)' : 'rgba(251,191,36,0.15)', color: reg.status === 'confirmed' ? '#4ade80' : '#fbbf24', border: `1px solid ${reg.status === 'confirmed' ? 'rgba(74,222,128,0.3)' : 'rgba(251,191,36,0.3)'}` }}>
                          {reg.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default EventRegistrationsPage;
