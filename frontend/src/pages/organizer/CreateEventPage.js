import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, MapPin, Users, Tag, FileText, Settings } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import FormBuilder from '../../components/forms/FormBuilder';
import { eventsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['technical', 'cultural', 'sports', 'workshop', 'seminar', 'hackathon', 'other'];
const TABS = ['Details', 'Registration Form', 'Settings'];

const CreateEventPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: 'technical',
    date: '', endDate: '', venue: '', capacity: 100,
    registrationDeadline: '', tags: '', prizes: '', fees: 0,
    status: 'published', banner: '',
  });
  const [formFields, setFormFields] = useState([]);

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        capacity: parseInt(form.capacity),
        fees: parseFloat(form.fees) || 0,
        formFields,
      };
      await eventsAPI.create(payload);
      toast.success('Event created successfully! 🎉');
      navigate('/organizer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { marginBottom: 0 };

  const Field = ({ label, icon, required, children }) => (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', marginBottom: 8 }}>
        {icon && <span style={{ color: 'var(--text-muted)' }}>{icon}</span>}
        {label}
        {required && <span style={{ color: '#f87171' }}>*</span>}
      </label>
      {children}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '48px 24px 80px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 36 }}>
          <Link to="/organizer/dashboard">
            <motion.button whileHover={{ scale: 1.05 }} style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
              <ArrowLeft size={16} />
            </motion.button>
          </Link>
          <div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 30, color: 'var(--text-primary)', margin: '0 0 4px' }}>Create Event</h1>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>Fill in the details to publish your event</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 14, padding: 4 }}>
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)} style={{
              flex: 1, padding: '10px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13,
              background: activeTab === i ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent',
              color: activeTab === i ? 'white' : 'var(--text-secondary)',
              transition: 'all 0.2s ease',
            }}>
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Tab 0: Details */}
          {activeTab === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <Field label="Event Title" icon={<FileText size={14} />} required>
                <input className="input-glass" placeholder="e.g. National Hackathon 2025" value={form.title} onChange={e => update('title', e.target.value)} required />
              </Field>

              <Field label="Description" required>
                <textarea className="input-glass" placeholder="Describe your event in detail..." rows={5} value={form.description} onChange={e => update('description', e.target.value)} required style={{ resize: 'vertical', fontFamily: 'DM Sans, sans-serif' }} />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Category" icon={<Tag size={14} />} required>
                  <select className="input-glass" value={form.category} onChange={e => update('category', e.target.value)} style={{ cursor: 'pointer', textTransform: 'capitalize' }}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Status">
                  <select className="input-glass" value={form.status} onChange={e => update('status', e.target.value)} style={{ cursor: 'pointer' }}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </Field>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Start Date & Time" icon={<Calendar size={14} />} required>
                  <input type="datetime-local" className="input-glass" value={form.date} onChange={e => update('date', e.target.value)} required />
                </Field>
                <Field label="End Date & Time">
                  <input type="datetime-local" className="input-glass" value={form.endDate} onChange={e => update('endDate', e.target.value)} />
                </Field>
              </div>

              <Field label="Venue" icon={<MapPin size={14} />} required>
                <input className="input-glass" placeholder="e.g. Main Auditorium, Block A" value={form.venue} onChange={e => update('venue', e.target.value)} required />
              </Field>

              <Field label="Banner Image URL">
                <input className="input-glass" placeholder="https://example.com/banner.jpg" value={form.banner} onChange={e => update('banner', e.target.value)} />
              </Field>

              <Field label="Tags (comma-separated)">
                <input className="input-glass" placeholder="e.g. coding, ai, machine-learning" value={form.tags} onChange={e => update('tags', e.target.value)} />
              </Field>

              <Field label="Prizes / Rewards">
                <textarea className="input-glass" placeholder="First prize: ₹10,000 cash, trophy..." rows={3} value={form.prizes} onChange={e => update('prizes', e.target.value)} style={{ resize: 'vertical', fontFamily: 'DM Sans, sans-serif' }} />
              </Field>
            </motion.div>
          )}

          {/* Tab 1: Form Builder */}
          {activeTab === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '28px' }}>
              <FormBuilder fields={formFields} onChange={setFormFields} />
            </motion.div>
          )}

          {/* Tab 2: Settings */}
          {activeTab === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Capacity" icon={<Users size={14} />} required>
                  <input type="number" className="input-glass" min="1" value={form.capacity} onChange={e => update('capacity', e.target.value)} required />
                </Field>
                <Field label="Registration Fee (₹)">
                  <input type="number" className="input-glass" min="0" step="0.01" value={form.fees} onChange={e => update('fees', e.target.value)} />
                </Field>
              </div>
              <Field label="Registration Deadline">
                <input type="datetime-local" className="input-glass" value={form.registrationDeadline} onChange={e => update('registrationDeadline', e.target.value)} />
              </Field>

              <div style={{ padding: '16px', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Settings size={15} color="#818cf8" />
                  <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#818cf8' }}>Summary</span>
                </div>
                <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div>📌 Title: {form.title || '—'}</div>
                  <div>🗂 Category: {form.category}</div>
                  <div>👥 Capacity: {form.capacity}</div>
                  <div>📝 Form Fields: {formFields.length}</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Navigation buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            <button type="button" onClick={() => setActiveTab(Math.max(0, activeTab - 1))} disabled={activeTab === 0} className="btn-ghost" style={{ padding: '11px 22px', opacity: activeTab === 0 ? 0.4 : 1 }}>
              ← Previous
            </button>
            {activeTab < TABS.length - 1 ? (
              <button type="button" onClick={() => setActiveTab(activeTab + 1)} className="btn-primary" style={{ padding: '11px 22px' }}>
                Next →
              </button>
            ) : (
              <motion.button type="submit" whileHover={{ scale: 1.03, boxShadow: '0 8px 30px rgba(99,102,241,0.4)' }} whileTap={{ scale: 0.97 }} disabled={loading} className="btn-primary" style={{ padding: '11px 32px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Creating...' : '🚀 Publish Event'}
              </motion.button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
