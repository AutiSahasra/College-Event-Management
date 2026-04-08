import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Users, Eye, Send, BarChart2, Calendar, TrendingUp } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Navbar from '../../components/layout/Navbar';
import StatCard from '../../components/ui/StatCard';
import Modal from '../../components/ui/Modal';
import { eventsAPI, registrationsAPI, notificationsAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const PIE_COLORS = ['#6366f1', '#22d3ee', '#f472b6', '#4ade80', '#fbbf24', '#a78bfa'];

const OrganizerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifModal, setNotifModal] = useState({ open: false, eventId: null, eventTitle: '' });
  const [notifForm, setNotifForm] = useState({ title: '', message: '' });
  const [sendingNotif, setSendingNotif] = useState(false);

  useEffect(() => {
    eventsAPI.getMyEvents()
      .then(res => setEvents(res.data.data))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await eventsAPI.delete(id);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast.success('Event deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleSendNotification = async () => {
    if (!notifForm.title || !notifForm.message) { toast.error('Fill in title and message'); return; }
    setSendingNotif(true);
    try {
      const res = await notificationsAPI.send({ ...notifForm, eventId: notifModal.eventId });
      toast.success(res.data.message);
      setNotifModal({ open: false, eventId: null, eventTitle: '' });
      setNotifForm({ title: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setSendingNotif(false);
    }
  };

  const totalRegistrations = events.reduce((sum, e) => sum + (e.registrationCount || e.registeredCount || 0), 0);
  const activeEvents = events.filter(e => !isPast(new Date(e.date)) && e.status === 'published').length;
  const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);

  const chartData = events.slice(0, 6).map(e => ({
    name: e.title.substring(0, 12) + (e.title.length > 12 ? '...' : ''),
    registered: e.registrationCount || e.registeredCount || 0,
    capacity: e.capacity,
  }));

  const pieData = events.reduce((acc, e) => {
    const cat = e.category || 'other';
    const existing = acc.find(a => a.name === cat);
    if (existing) existing.value++;
    else acc.push({ name: cat, value: 1 });
    return acc;
  }, []);

  const stats = [
    { icon: <Calendar size={20} />, label: 'Total Events', value: events.length, color: '#6366f1', delay: 0 },
    { icon: <TrendingUp size={20} />, label: 'Active Events', value: activeEvents, color: '#22d3ee', delay: 0.1 },
    { icon: <Users size={20} />, label: 'Total Registrations', value: totalRegistrations, color: '#4ade80', delay: 0.2 },
    { icon: <BarChart2 size={20} />, label: 'Total Capacity', value: totalCapacity, color: '#f472b6', delay: 0.3 },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 24px 80px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 36, flexWrap: 'wrap', gap: 16 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 34, color: 'var(--text-primary)', margin: '0 0 6px' }}>
              Organizer Dashboard
            </h1>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: 'var(--text-secondary)' }}>
              Manage your events and track registrations
            </p>
          </motion.div>
          <Link to="/organizer/events/create">
            <motion.button whileHover={{ scale: 1.04, boxShadow: '0 10px 30px rgba(99,102,241,0.4)' }} whileTap={{ scale: 0.97 }} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 22px', fontSize: 14 }}>
              <Plus size={16} /> Create Event
            </motion.button>
          </Link>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Charts */}
        {events.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, marginBottom: 32 }}>
            {/* Bar chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '24px' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: '0 0 20px' }}>Registrations vs Capacity</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barGap={4}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: 10, fontFamily: 'DM Sans' }} />
                  <Bar dataKey="capacity" fill="rgba(99,102,241,0.2)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="registered" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Pie chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '24px' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: '0 0 20px' }}>Events by Category</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {pieData.map((_, index) => <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: 10, fontFamily: 'DM Sans' }} />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        )}

        {/* Events table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)', margin: '0 0 20px' }}>My Events</h2>

          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 12, marginBottom: 10 }} />)
          ) : events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 32px', background: 'var(--glass-bg)', border: '2px dashed var(--glass-border)', borderRadius: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 14 }}>✨</div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)', margin: '0 0 10px' }}>No events created yet</h3>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: 'var(--text-secondary)', marginBottom: 24 }}>Create your first event and start managing registrations</p>
              <Link to="/organizer/events/create">
                <button className="btn-primary" style={{ padding: '11px 28px' }}>Create First Event</button>
              </Link>
            </div>
          ) : (
            <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Date</th>
                      <th>Registrations</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event, i) => {
                      const expired = isPast(new Date(event.date));
                      const fillPct = Math.min(((event.registrationCount || event.registeredCount || 0) / event.capacity) * 100, 100);
                      return (
                        <motion.tr key={event._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                          <td>
                            <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{event.title}</div>
                            <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>📍 {event.venue}</div>
                          </td>
                          <td style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                            {format(new Date(event.date), 'MMM d, yyyy')}
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 120 }}>
                              <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>
                                {event.registrationCount || event.registeredCount || 0} / {event.capacity}
                              </div>
                              <div style={{ height: 4, background: 'var(--glass-border)', borderRadius: 2 }}>
                                <div style={{ height: '100%', background: fillPct >= 90 ? '#f87171' : '#6366f1', borderRadius: 2, width: `${fillPct}%`, transition: 'width 0.5s ease' }} />
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{
                              padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', fontFamily: 'DM Sans, sans-serif',
                              background: expired ? 'rgba(148,163,184,0.15)' : event.status === 'published' ? 'rgba(74,222,128,0.15)' : 'rgba(251,191,36,0.15)',
                              color: expired ? '#94a3b8' : event.status === 'published' ? '#4ade80' : '#fbbf24',
                              border: `1px solid ${expired ? 'rgba(148,163,184,0.3)' : event.status === 'published' ? 'rgba(74,222,128,0.3)' : 'rgba(251,191,36,0.3)'}`,
                            }}>
                              {expired ? 'Ended' : event.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => navigate(`/events/${event._id}`)} title="View" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
                                <Eye size={13} />
                              </button>
                              <button onClick={() => navigate(`/organizer/events/${event._id}/registrations`)} title="Registrations" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22d3ee' }}>
                                <Users size={13} />
                              </button>
                              <button onClick={() => { navigate(`/organizer/events/${event._id}/edit`); }} title="Edit" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
                                <Edit2 size={13} />
                              </button>
                              <button onClick={() => setNotifModal({ open: true, eventId: event._id, eventTitle: event.title })} title="Send Notification" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                                <Send size={13} />
                              </button>
                              <button onClick={() => handleDelete(event._id, event.title)} title="Delete" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Notification Modal */}
      <Modal isOpen={notifModal.open} onClose={() => setNotifModal({ open: false, eventId: null, eventTitle: '' })} title="Send Notification">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ padding: '12px 16px', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 10 }}>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
              Sending to all registrants of: <strong style={{ color: 'var(--text-primary)' }}>{notifModal.eventTitle}</strong>
            </p>
          </div>
          <div>
            <label style={{ display: 'block', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', marginBottom: 8 }}>Notification Title</label>
            <input className="input-glass" placeholder="e.g. Venue Change Notice" value={notifForm.title} onChange={e => setNotifForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label style={{ display: 'block', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', marginBottom: 8 }}>Message</label>
            <textarea className="input-glass" placeholder="Write your message here..." rows={4} value={notifForm.message} onChange={e => setNotifForm(f => ({ ...f, message: e.target.value }))} style={{ resize: 'vertical', fontFamily: 'DM Sans, sans-serif' }} />
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSendNotification} disabled={sendingNotif} className="btn-primary" style={{ padding: '12px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: sendingNotif ? 0.7 : 1 }}>
            {sendingNotif ? 'Sending...' : <><Send size={15} /> Send Notification</>}
          </motion.button>
        </div>
      </Modal>
    </div>
  );
};

export default OrganizerDashboard;
