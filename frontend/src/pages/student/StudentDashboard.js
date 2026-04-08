import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, Bell, CheckCircle, XCircle, Ticket, RefreshCw, Wifi } from 'lucide-react';
import { format, isPast, differenceInDays, differenceInHours } from 'date-fns';
import Navbar from '../../components/layout/Navbar';
import StatCard from '../../components/ui/StatCard';
import useEventPolling from '../../hooks/useEventPolling';
import { registrationsAPI, notificationsAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const CountdownTimer = ({ date }) => {
  const now    = new Date();
  const target = new Date(date);
  if (isPast(target)) return <span style={{ color: '#f87171', fontSize: 12, fontFamily: 'DM Sans, sans-serif' }}>Ended</span>;
  const days  = differenceInDays(target, now);
  const hours = differenceInHours(target, now) % 24;
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {[{ v: days, l: 'd' }, { v: hours, l: 'h' }].map(({ v, l }) => (
        <div key={l} style={{ textAlign: 'center', padding: '4px 8px', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 8 }}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: '#818cf8' }}>{v}</div>
          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{l}</div>
        </div>
      ))}
    </div>
  );
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations,  setRegistrations]  = useState([]);
  const [notifications,  setNotifications]  = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [notifBadge,     setNotifBadge]     = useState(false);
  const [eventBadge,     setEventBadge]     = useState(false);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [regRes, notifRes] = await Promise.all([
        registrationsAPI.getMyRegistrations(),
        notificationsAPI.getAll({ limit: 15 }),
      ]);
      setRegistrations(regRes.data.data);
      setNotifications(notifRes.data.data);
      setNotifBadge(false);
      setEventBadge(false);
    } catch {
      if (!silent) toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Poll for event changes (organizer edits/deletes show here)
  const handleEventChange = useCallback(() => {
    setEventBadge(true);
  }, []);
  useEventPolling(handleEventChange, 10000);

  // Poll notifications every 15 s
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const res = await notificationsAPI.getAll({ limit: 15 });
        const incoming = res.data.data;
        const prevUnread = notifications.filter(n => !n.isRead).length;
        const newUnread  = incoming.filter(n => !n.isRead).length;
        if (newUnread > prevUnread) {
          setNotifications(incoming);
          setNotifBadge(true);
          toast(`🔔 You have ${newUnread - prevUnread} new notification(s)`, { duration: 3000 });
        }
      } catch { /* silent */ }
    }, 15000);
    return () => clearInterval(t);
  }, [notifications]);

  const handleCancel = async (regId, eventTitle) => {
    if (!window.confirm(`Cancel registration for "${eventTitle}"?`)) return;
    try {
      await registrationsAPI.cancel(regId);
      setRegistrations(prev => prev.filter(r => r._id !== regId));
      toast.success('Registration cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setNotifBadge(false);
    } catch { /* silent */ }
  };

  const upcoming = registrations.filter(r => r.eventId && !isPast(new Date(r.eventId.date)));
  const past     = registrations.filter(r => r.eventId && isPast(new Date(r.eventId.date)));
  const unread   = notifications.filter(n => !n.isRead).length;

  const stats = [
    { icon: <Ticket size={20} />,       label: 'Total Registrations', value: registrations.length, color: '#6366f1' },
    { icon: <Calendar size={20} />,     label: 'Upcoming Events',     value: upcoming.length,       color: '#22d3ee' },
    { icon: <CheckCircle size={20} />,  label: 'Past Events',         value: past.length,           color: '#4ade80' },
    { icon: <Bell size={20} />,         label: 'Unread Notifications', value: unread,               color: '#f472b6' },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 24px 80px' }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 34, color: 'var(--text-primary)', margin: '0 0 6px' }}>
              Welcome back, <span style={{ background: 'linear-gradient(135deg,#6366f1,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{user?.name.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: 'var(--text-secondary)', margin: 0 }}>
              {user?.department && `${user.department} • `}{user?.year}
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => loadData({ silent: true })} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', fontSize: 13 }}>
            <RefreshCw size={14} /> Sync
          </motion.button>
        </motion.div>

        {/* Banners for live changes */}
        <AnimatePresence>
          {eventBadge && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              onClick={() => loadData({ silent: true })}
              style={{ marginBottom: 20, padding: '12px 20px', borderRadius: 12, cursor: 'pointer', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.35)', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <Wifi size={15} color="#818cf8" />
              <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, color: '#818cf8' }}>
                Some events were updated by organizers — tap to sync
              </span>
            </motion.div>
          )}
          {notifBadge && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              onClick={markAllRead}
              style={{ marginBottom: 20, padding: '12px 20px', borderRadius: 12, cursor: 'pointer', background: 'rgba(244,114,182,0.08)', border: '1px solid rgba(244,114,182,0.3)', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <Bell size={15} color="#f472b6" />
              <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, color: '#f472b6' }}>
                You have new notifications — tap to mark as read
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 36 }}>
          {stats.map((s, i) => <StatCard key={s.label} {...s} delay={i * 0.1} />)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
          {/* Registrations */}
          <div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)', margin: '0 0 20px' }}>My Registered Events</h2>

            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 16, padding: 20, marginBottom: 16 }}>
                  <div className="skeleton" style={{ height: 18, width: '60%', marginBottom: 10 }} />
                  <div className="skeleton" style={{ height: 14, width: '40%' }} />
                </div>
              ))
            ) : registrations.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '48px 32px', background: 'var(--glass-bg)', border: '2px dashed var(--glass-border)', borderRadius: 20 }}>
                <div style={{ fontSize: 48, marginBottom: 14 }}>🎪</div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', margin: '0 0 10px' }}>No events yet</h3>
                <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 }}>Discover and register for exciting campus events</p>
                <Link to="/events"><button className="btn-primary" style={{ padding: '10px 24px' }}>Browse Events</button></Link>
              </motion.div>
            ) : (
              <>
                {upcoming.length > 0 && (
                  <div style={{ marginBottom: 24 }}>
                    <h3 style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 13, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 12px' }}>Upcoming</h3>
                    {upcoming.map((reg, i) => (
                      <motion.div key={reg._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                        style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 16, padding: '18px 20px', marginBottom: 12, display: 'flex', gap: 16, alignItems: 'center' }}
                      >
                        <div style={{ width: 50, height: 50, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#22d3ee)', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, lineHeight: 1 }}>{format(new Date(reg.eventId.date), 'd')}</div>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 9, textTransform: 'uppercase' }}>{format(new Date(reg.eventId.date), 'MMM')}</div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <Link to={`/events/${reg.eventId._id}`} style={{ textDecoration: 'none' }}>
                            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 4 }}>{reg.eventId.title}</div>
                          </Link>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>📍 {reg.eventId.venue}</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                          <CountdownTimer date={reg.eventId.date} />
                          <button onClick={() => handleCancel(reg._id, reg.eventId.title)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', fontSize: 11, fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <XCircle size={12} /> Cancel
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {past.length > 0 && (
                  <div>
                    <h3 style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 13, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 12px' }}>Past Events</h3>
                    {past.map(reg => (
                      <div key={reg._id} style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 16, padding: '14px 18px', marginBottom: 10, display: 'flex', gap: 14, alignItems: 'center', opacity: 0.65 }}>
                        <CheckCircle size={18} color="#4ade80" style={{ flexShrink: 0 }} />
                        <div>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{reg.eventId.title}</div>
                          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)' }}>{format(new Date(reg.eventId.date), 'MMM d, yyyy')}</div>
                        </div>
                        <span style={{ marginLeft: 'auto', fontSize: 11, padding: '3px 10px', borderRadius: 20, background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)', color: '#4ade80', fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>Attended</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Notifications panel */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)', margin: 0 }}>
                Notifications {unread > 0 && <span style={{ color: '#f472b6' }}>({unread})</span>}
              </h2>
              {unread > 0 && (
                <button onClick={markAllRead} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--accent-primary)', fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>
                  Mark all read
                </button>
              )}
            </div>
            <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, overflow: 'hidden' }}>
              {loading ? (
                <div style={{ padding: 20 }}>
                  {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 10, marginBottom: 10 }} />)}
                </div>
              ) : notifications.length === 0 ? (
                <div style={{ padding: '40px 24px', textAlign: 'center' }}>
                  <Bell size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                  <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-muted)' }}>No notifications yet</p>
                </div>
              ) : (
                <AnimatePresence>
                  {notifications.map((n, i) => (
                    <motion.div key={n._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '14px 18px', borderBottom: i < notifications.length - 1 ? '1px solid var(--glass-border)' : 'none', background: n.isRead ? 'transparent' : 'rgba(99,102,241,0.05)', position: 'relative' }}>
                      {!n.isRead && <div style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', width: 6, height: 6, borderRadius: '50%', background: '#6366f1' }} />}
                      <div style={{ paddingLeft: n.isRead ? 0 : 10 }}>
                        <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', marginBottom: 3 }}>{n.title}</div>
                        <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, lineHeight: 1.4 }}>{n.message}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>
                          {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
