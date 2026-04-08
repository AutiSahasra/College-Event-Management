import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight, Clock } from 'lucide-react';
import { format, formatDistanceToNow, isPast } from 'date-fns';

const CATEGORY_COLORS = {
  technical: { bg: 'rgba(99,102,241,0.15)', text: '#818cf8', border: 'rgba(99,102,241,0.3)' },
  cultural: { bg: 'rgba(244,114,182,0.15)', text: '#f472b6', border: 'rgba(244,114,182,0.3)' },
  sports: { bg: 'rgba(34,197,94,0.15)', text: '#4ade80', border: 'rgba(34,197,94,0.3)' },
  workshop: { bg: 'rgba(34,211,238,0.15)', text: '#22d3ee', border: 'rgba(34,211,238,0.3)' },
  seminar: { bg: 'rgba(251,191,36,0.15)', text: '#fbbf24', border: 'rgba(251,191,36,0.3)' },
  hackathon: { bg: 'rgba(167,139,250,0.15)', text: '#a78bfa', border: 'rgba(167,139,250,0.3)' },
  other: { bg: 'rgba(148,163,184,0.15)', text: '#94a3b8', border: 'rgba(148,163,184,0.3)' },
};

const GRADIENT_BANNERS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

const EventCard = ({ event, index = 0 }) => {
  const cat = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;
  const isFull = event.registeredCount >= event.capacity;
  const isExpired = isPast(new Date(event.date));
  const seatsLeft = event.capacity - event.registeredCount;
  const fillPercent = Math.min((event.registeredCount / event.capacity) * 100, 100);
  const bannerGradient = GRADIENT_BANNERS[index % GRADIENT_BANNERS.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
      whileHover={{ y: -6 }}
      style={{ height: '100%' }}
    >
      <Link to={`/events/${event._id}`} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
        <div style={{
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--glass-border)',
          borderRadius: 20,
          overflow: 'hidden',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)',
          position: 'relative',
        }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)';
            e.currentTarget.style.boxShadow = '0 20px 60px rgba(99,102,241,0.2)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'var(--glass-border)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Banner */}
          <div style={{
            height: 140,
            background: event.banner || bannerGradient,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
            flexShrink: 0,
          }}>
            {/* Overlay */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.6) 100%)' }} />

            {/* Category badge */}
            <div style={{
              position: 'absolute', top: 12, left: 12,
              padding: '4px 10px', borderRadius: 20,
              background: cat.bg,
              color: cat.text,
              border: `1px solid ${cat.border}`,
              fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              fontFamily: 'DM Sans, sans-serif',
              backdropFilter: 'blur(8px)',
            }}>
              {event.category}
            </div>

            {/* Status badge */}
            {(isFull || isExpired) && (
              <div style={{
                position: 'absolute', top: 12, right: 12,
                padding: '4px 10px', borderRadius: 20,
                background: 'rgba(239,68,68,0.85)',
                color: 'white',
                fontSize: 10, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase',
                fontFamily: 'DM Sans, sans-serif',
              }}>
                {isExpired ? 'Ended' : 'Full'}
              </div>
            )}
          </div>

          {/* Content */}
          <div style={{ padding: '18px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{
              fontFamily: 'Syne, sans-serif',
              fontWeight: 700,
              fontSize: 16,
              color: 'var(--text-primary)',
              lineHeight: 1.3,
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {event.title}
            </h3>

            <p style={{
              fontSize: 13,
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {event.description}
            </p>

            {/* Meta info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 'auto' }}>
              {[
                { icon: <Calendar size={13} />, text: format(new Date(event.date), 'MMM d, yyyy • h:mm a') },
                { icon: <MapPin size={13} />, text: event.venue },
              ].map(({ icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-muted)', fontSize: 12 }}>
                  <span style={{ color: 'var(--accent-primary)', flexShrink: 0 }}>{icon}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'DM Sans, sans-serif' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Capacity bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>
                  <Users size={12} />
                  <span>{event.registeredCount}/{event.capacity} registered</span>
                </div>
                <span style={{ fontSize: 11, color: isFull ? '#f87171' : '#4ade80', fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
                  {isFull ? 'Full' : `${seatsLeft} left`}
                </span>
              </div>
              <div style={{ height: 4, background: 'var(--glass-bg)', borderRadius: 2, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${fillPercent}%` }}
                  transition={{ duration: 0.8, delay: index * 0.06 + 0.3 }}
                  style={{
                    height: '100%',
                    background: fillPercent >= 90 ? 'linear-gradient(90deg,#f59e0b,#f87171)' : 'linear-gradient(90deg,#6366f1,#22d3ee)',
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>

            {/* CTA */}
            <motion.div
              whileHover={{ x: 4 }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                paddingTop: 12, borderTop: '1px solid var(--glass-border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>
                <Clock size={12} />
                <span>{isExpired ? 'Event ended' : formatDistanceToNow(new Date(event.date), { addSuffix: true })}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600, color: 'var(--accent-primary)', fontFamily: 'DM Sans, sans-serif' }}>
                View details <ArrowRight size={14} />
              </div>
            </motion.div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export const EventCardSkeleton = () => (
  <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 20, overflow: 'hidden' }}>
    <div className="skeleton" style={{ height: 140 }} />
    <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="skeleton" style={{ height: 18, width: '80%' }} />
      <div className="skeleton" style={{ height: 14, width: '60%' }} />
      <div className="skeleton" style={{ height: 12, width: '90%' }} />
      <div className="skeleton" style={{ height: 12, width: '70%' }} />
      <div className="skeleton" style={{ height: 4 }} />
    </div>
  </div>
);

export default EventCard;
