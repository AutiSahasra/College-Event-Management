import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Clock, ArrowLeft, Tag, Trophy, DollarSign, CheckCircle } from 'lucide-react';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import Navbar from '../components/layout/Navbar';
import Modal from '../components/ui/Modal';
import DynamicFormRenderer from '../components/forms/DynamicFormRenderer';
import { eventsAPI, registrationsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const GRADIENT_BANNERS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
];

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [formValues, setFormValues] = useState({});

  useEffect(() => {
    eventsAPI.getOne(id)
      .then(res => setEvent(res.data.data))
      .catch(() => toast.error('Event not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRegister = async () => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'student') { toast.error('Only students can register for events'); return; }

    setRegistering(true);
    try {
      await registrationsAPI.register({ eventId: id, responses: formValues });
      setRegistered(true);
      setModalOpen(false);
      setEvent(prev => ({ ...prev, registeredCount: prev.registeredCount + 1 }));
      toast.success('🎉 Successfully registered!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const openRegisterModal = () => {
    if (!user) { navigate('/login'); return; }
    if (event.formFields?.length > 0) {
      setModalOpen(true);
    } else {
      handleRegister();
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: 68 }}>
        <Navbar />
        <div style={{ maxWidth: 900, margin: '48px auto', padding: '0 24px' }}>
          <div className="skeleton" style={{ height: 320, borderRadius: 20, marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 40, width: '60%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 20, width: '50%' }} />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: 68, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Navbar />
        <h2 style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>Event not found</h2>
        <Link to="/events" style={{ color: 'var(--accent-primary)', fontFamily: 'DM Sans, sans-serif', marginTop: 12 }}>← Back to events</Link>
      </div>
    );
  }

  const isFull = event.registeredCount >= event.capacity;
  const isExpired = isPast(new Date(event.date));
  const seatsLeft = event.capacity - event.registeredCount;
  const fillPercent = Math.min((event.registeredCount / event.capacity) * 100, 100);
  const canRegister = !registered && !isFull && !isExpired && user?.role === 'student';

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px 80px' }}>
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} style={{ marginBottom: 28 }}>
          <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
            <ArrowLeft size={16} /> Back to Events
          </button>
        </motion.div>

        {/* Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{
            height: 320, borderRadius: 24, overflow: 'hidden',
            background: event.banner || GRADIENT_BANNERS[0],
            backgroundSize: 'cover', backgroundPosition: 'center',
            position: 'relative', marginBottom: 32,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.7))' }} />
          <div style={{ position: 'absolute', bottom: 28, left: 32, right: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <span style={{ display: 'inline-block', marginBottom: 10, padding: '5px 12px', borderRadius: 20, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'DM Sans, sans-serif' }}>
                {event.category}
              </span>
              <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 32, color: 'white', margin: 0, lineHeight: 1.2 }}>
                {event.title}
              </h1>
            </div>
            {(isFull || isExpired) && (
              <span style={{ padding: '8px 16px', borderRadius: 20, background: 'rgba(239,68,68,0.85)', color: 'white', fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', fontFamily: 'DM Sans, sans-serif' }}>
                {isExpired ? 'Event Ended' : 'Fully Booked'}
              </span>
            )}
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'start' }}>
          {/* Left: details */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            {/* Organizer */}
            {event.organizerId && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, padding: '12px 16px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#a78bfa,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: 'white' }}>
                  {event.organizerId.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{event.organizerId.name}</div>
                  <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: 'var(--text-muted)' }}>Event Organizer</div>
                </div>
              </div>
            )}

            {/* Description */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, color: 'var(--text-primary)', margin: '0 0 14px' }}>About this Event</h2>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>
                {event.description}
              </p>
            </div>

            {/* Tags */}
            {event.tags?.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, color: 'var(--text-muted)', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>
                  <Tag size={14} /> Tags
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {event.tags.map(tag => (
                    <span key={tag} style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#818cf8', fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Prizes */}
            {event.prizes && (
              <div style={{ padding: '16px 20px', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.25)', borderRadius: 14, marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Trophy size={16} color="#fbbf24" />
                  <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, color: '#fbbf24' }}>Prizes</span>
                </div>
                <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>{event.prizes}</p>
              </div>
            )}
          </motion.div>

          {/* Right: info card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ position: 'sticky', top: 88 }}>
            <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '24px', marginBottom: 16 }}>
              {/* Info rows */}
              {[
                { icon: <Calendar size={16} />, label: 'Date & Time', value: format(new Date(event.date), 'EEEE, MMM d yyyy • h:mm a') },
                { icon: <MapPin size={16} />, label: 'Venue', value: event.venue },
                { icon: <Clock size={16} />, label: 'Time Until', value: isExpired ? 'Event has ended' : formatDistanceToNow(new Date(event.date), { addSuffix: true }) },
                ...(event.fees > 0 ? [{ icon: <DollarSign size={16} />, label: 'Entry Fee', value: `₹${event.fees}` }] : []),
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', gap: 12, marginBottom: 18, alignItems: 'flex-start' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8', flexShrink: 0 }}>
                    {row.icon}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>{row.label}</div>
                    <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{row.value}</div>
                  </div>
                </div>
              ))}

              {/* Capacity */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>
                    <Users size={14} /> {event.registeredCount} / {event.capacity} registered
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: isFull ? '#f87171' : '#4ade80', fontFamily: 'DM Sans, sans-serif' }}>
                    {isFull ? 'Full' : `${seatsLeft} seats left`}
                  </span>
                </div>
                <div style={{ height: 8, background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${fillPercent}%` }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    style={{ height: '100%', background: fillPercent >= 90 ? 'linear-gradient(90deg,#f59e0b,#f87171)' : 'linear-gradient(90deg,#6366f1,#22d3ee)', borderRadius: 4 }}
                  />
                </div>
              </div>

              {/* Register button */}
              {registered ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px', borderRadius: 14, background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)' }}>
                  <CheckCircle size={18} color="#4ade80" />
                  <span style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 15, color: '#4ade80' }}>You're Registered!</span>
                </div>
              ) : (
                <motion.button
                  whileHover={canRegister ? { scale: 1.03, boxShadow: '0 10px 30px rgba(99,102,241,0.4)' } : {}}
                  whileTap={canRegister ? { scale: 0.97 } : {}}
                  onClick={openRegisterModal}
                  disabled={!canRegister}
                  className="btn-primary"
                  style={{
                    width: '100%', padding: '14px', fontSize: 15,
                    opacity: (!canRegister) ? 0.5 : 1,
                    cursor: !canRegister ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isExpired ? 'Event Ended' : isFull ? 'Fully Booked' : !user ? 'Login to Register' : user.role !== 'student' ? 'Only for Students' : 'Register Now'}
                </motion.button>
              )}

              {!user && (
                <p style={{ textAlign: 'center', fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-muted)', marginTop: 10 }}>
                  <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>Sign in</Link> to register for this event
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Registration Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Complete Registration">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ padding: '14px 16px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', marginBottom: 4 }}>{event.title}</div>
            <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)' }}>{format(new Date(event.date), 'MMM d, yyyy')} • {event.venue}</div>
          </div>

          <DynamicFormRenderer
            fields={event.formFields || []}
            values={formValues}
            onChange={setFormValues}
          />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRegister}
            disabled={registering}
            className="btn-primary"
            style={{ padding: '13px', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: registering ? 0.7 : 1 }}
          >
            {registering ? <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', animation: 'spin 0.8s linear infinite' }} /> : '🎉 Confirm Registration'}
          </motion.button>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </Modal>
    </div>
  );
};

export default EventDetailPage;
