import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Users, Calendar, Shield, Star, TrendingUp } from 'lucide-react';
import Navbar from '../components/layout/Navbar';

const features = [
  { icon: <Calendar size={22} />, title: 'Smart Event Discovery', desc: 'Browse and filter events by category, date, or keyword with real-time search.' },
  { icon: <Users size={22} />, title: 'Easy Registration', desc: 'Register for events with custom forms. Track your registrations in one place.' },
  { icon: <Zap size={22} />, title: 'Live Notifications', desc: 'Get instant updates about events you\'re registered for or interested in.' },
  { icon: <TrendingUp size={22} />, title: 'Organizer Analytics', desc: 'Track registrations, capacity, and engagement with beautiful dashboards.' },
  { icon: <Shield size={22} />, title: 'Role-based Access', desc: 'Students, Organizers, and Admins each get tailored experiences.' },
  { icon: <Star size={22} />, title: 'Form Builder', desc: 'Create dynamic registration forms with drag-and-drop field configuration.' },
];

const stats = [
  { value: '500+', label: 'Events Hosted' },
  { value: '12K+', label: 'Students Registered' },
  { value: '150+', label: 'Organizers' },
  { value: '98%', label: 'Satisfaction Rate' },
];

const LandingPage = () => {
  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      {/* Hero Section */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', paddingTop: 80, position: 'relative', overflow: 'hidden' }}>
        {/* Animated background orbs */}
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, #6366f1, transparent)', top: -200, right: -200, pointerEvents: 'none' }}
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, #22d3ee, transparent)', bottom: -200, left: -200, pointerEvents: 'none' }}
        />

        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>

            {/* Left: text */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              >
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '6px 14px', borderRadius: 20,
                  background: 'rgba(99,102,241,0.15)',
                  border: '1px solid rgba(99,102,241,0.3)',
                  marginBottom: 28,
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', boxShadow: '0 0 8px #6366f1', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#818cf8', fontFamily: 'DM Sans, sans-serif', letterSpacing: '0.02em' }}>
                    Campus Event Platform
                  </span>
                </div>

                <h1 style={{
                  fontFamily: 'Syne, sans-serif',
                  fontWeight: 800,
                  fontSize: 'clamp(36px, 5vw, 62px)',
                  lineHeight: 1.1,
                  color: 'var(--text-primary)',
                  margin: '0 0 24px',
                  letterSpacing: '-0.03em',
                }}>
                  Discover, Join &
                  <br />
                  <span style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    Manage Events
                  </span>
                </h1>

                <p style={{
                  fontSize: 18,
                  color: 'var(--text-secondary)',
                  fontFamily: 'DM Sans, sans-serif',
                  lineHeight: 1.7,
                  margin: '0 0 40px',
                  maxWidth: 480,
                }}>
                  The all-in-one platform for college events. Browse hackathons, workshops, cultural fests and more — register in seconds.
                </p>

                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <Link to="/events">
                    <motion.button
                      whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(99,102,241,0.5)' }}
                      whileTap={{ scale: 0.97 }}
                      className="btn-primary"
                      style={{ padding: '14px 28px', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      Explore Events <ArrowRight size={16} />
                    </motion.button>
                  </Link>
                  <Link to="/signup">
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      className="btn-ghost"
                      style={{ padding: '14px 28px', fontSize: 15 }}
                    >
                      Get Started Free
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Right: floating cards */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{ position: 'relative', height: 440 }}
              className="hidden lg:block"
            >
              {/* Main card */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute', top: 20, left: 0,
                  width: 280, padding: 20,
                  background: 'var(--glass-bg)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 20,
                  boxShadow: '0 20px 60px rgba(99,102,241,0.2)',
                }}
              >
                <div style={{ height: 100, borderRadius: 12, background: 'linear-gradient(135deg, #667eea, #764ba2)', marginBottom: 14 }} />
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 6 }}>National Hackathon 2025</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>Dec 15 • Main Auditorium</div>
                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#818cf8', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', padding: '3px 8px', borderRadius: 20, fontWeight: 600 }}>HACKATHON</span>
                  <span style={{ fontSize: 12, color: '#4ade80', fontFamily: 'DM Sans, sans-serif' }}>28 seats left</span>
                </div>
              </motion.div>

              {/* Stat card */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                style={{
                  position: 'absolute', top: 0, right: 0,
                  padding: '16px 20px',
                  background: 'var(--glass-bg)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(34,211,238,0.3)',
                  borderRadius: 16,
                  boxShadow: '0 12px 40px rgba(34,211,238,0.15)',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', marginBottom: 4 }}>REGISTRATIONS TODAY</div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 32, color: '#22d3ee' }}>247</div>
                <div style={{ fontSize: 11, color: '#4ade80', fontFamily: 'DM Sans, sans-serif', marginTop: 2 }}>↑ 12% from yesterday</div>
              </motion.div>

              {/* Notification card */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                style={{
                  position: 'absolute', bottom: 40, right: 20,
                  width: 260, padding: '14px 16px',
                  background: 'var(--glass-bg)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(167,139,250,0.3)',
                  borderRadius: 14,
                  boxShadow: '0 12px 40px rgba(167,139,250,0.15)',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(167,139,250,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa', flexShrink: 0 }}>
                  <Zap size={16} />
                </div>
                <div>
                  <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>Registration Confirmed!</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Tech Symposium 2025</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats section */}
      <section style={{ padding: '80px 24px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              style={{
                textAlign: 'center', padding: '32px 24px',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(16px)',
                border: '1px solid var(--glass-border)',
                borderRadius: 16,
              }}
            >
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 36, background: 'linear-gradient(135deg,#6366f1,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                {stat.value}
              </div>
              <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section style={{ padding: '40px 24px 100px', maxWidth: 1280, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 60 }}
        >
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 40, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: '0 0 16px' }}>
            Everything you need,{' '}
            <span style={{ background: 'linear-gradient(135deg,#6366f1,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              all in one place
            </span>
          </h2>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 17, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
            Built specifically for college campuses with the features you actually need.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6, boxShadow: '0 20px 50px rgba(99,102,241,0.15)' }}
              style={{
                padding: '28px',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(16px)',
                border: '1px solid var(--glass-border)',
                borderRadius: 20,
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8', marginBottom: 18 }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: 'var(--text-primary)', margin: '0 0 10px' }}>
                {f.title}
              </h3>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '60px 24px 100px', maxWidth: 1280, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{
            textAlign: 'center', padding: '72px 40px',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(34,211,238,0.08) 100%)',
            border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: 28,
            position: 'relative', overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(99,102,241,0.2)', filter: 'blur(40px)' }} />
          <div style={{ position: 'absolute', bottom: -60, left: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(34,211,238,0.15)', filter: 'blur(40px)' }} />

          <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 40, color: 'var(--text-primary)', margin: '0 0 16px', position: 'relative', letterSpacing: '-0.02em' }}>
            Ready to get started?
          </h2>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 17, color: 'var(--text-secondary)', margin: '0 0 36px', position: 'relative' }}>
            Join thousands of students already using EventSphere.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', position: 'relative' }}>
            <Link to="/signup">
              <motion.button whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(99,102,241,0.5)' }} whileTap={{ scale: 0.97 }} className="btn-primary" style={{ padding: '14px 32px', fontSize: 15 }}>
                Create Free Account
              </motion.button>
            </Link>
            <Link to="/events">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="btn-ghost" style={{ padding: '14px 32px', fontSize: 15 }}>
                Browse Events
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--glass-border)', padding: '32px 24px', textAlign: 'center' }}>
        <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-muted)' }}>
          © 2025 EventSphere. Built for campus communities.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
