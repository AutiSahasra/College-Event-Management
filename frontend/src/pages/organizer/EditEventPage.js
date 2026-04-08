import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import FormBuilder from '../../components/forms/FormBuilder';
import { eventsAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const CATEGORIES = ['technical', 'cultural', 'sports', 'workshop', 'seminar', 'hackathon', 'other'];

const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [form, setForm] = useState({
    title: '', description: '', category: 'technical',
    date: '', endDate: '', venue: '', capacity: 100,
    registrationDeadline: '', tags: '', prizes: '', fees: 0,
    status: 'published', banner: '',
  });
  const [formFields, setFormFields] = useState([]);

  const formatForInput = (dateStr) => {
    if (!dateStr) return '';
    try { return format(new Date(dateStr), "yyyy-MM-dd'T'HH:mm"); } catch { return ''; }
  };

  useEffect(() => {
    eventsAPI.getOne(id)
      .then(res => {
        const e = res.data.data;
        setForm({
          title: e.title || '',
          description: e.description || '',
          category: e.category || 'technical',
          date: formatForInput(e.date),
          endDate: formatForInput(e.endDate),
          venue: e.venue || '',
          capacity: e.capacity || 100,
          registrationDeadline: formatForInput(e.registrationDeadline),
          tags: (e.tags || []).join(', '),
          prizes: e.prizes || '',
          fees: e.fees || 0,
          status: e.status || 'published',
          banner: e.banner || '',
        });
        setFormFields(e.formFields || []);
      })
      .catch(() => toast.error('Failed to load event'))
      .finally(() => setFetching(false));
  }, [id]);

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
      await eventsAPI.update(id, payload);
      toast.success('Event updated successfully!');
      navigate('/organizer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update event');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, required, children }) => (
    <div>
      <label style={{ display: 'block', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', marginBottom: 8 }}>
        {label}{required && <span style={{ color: '#f87171', marginLeft: 4 }}>*</span>}
      </label>
      {children}
    </div>
  );

  const TABS = ['Details', 'Form Builder', 'Settings'];

  if (fetching) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: 68 }}>
        <Navbar />
        <div style={{ maxWidth: 860, margin: '48px auto', padding: '0 24px' }}>
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 12, marginBottom: 16 }} />)}
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: 68 }}>
      <Navbar />
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '48px 24px 80px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 36 }}>
          <Link to="/organizer/dashboard">
            <motion.button whileHover={{ scale: 1.05 }} style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
              <ArrowLeft size={16} />
            </motion.button>
          </Link>
          <div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 30, color: 'var(--text-primary)', margin: '0 0 4px' }}>Edit Event</h1>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>{form.title}</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 14, padding: 4 }}>
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 13, background: activeTab === i ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent', color: activeTab === i ? 'white' : 'var(--text-secondary)', transition: 'all 0.2s ease' }}>
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {activeTab === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <Field label="Event Title" required>
                <input className="input-glass" value={form.title} onChange={e => update('title', e.target.value)} required />
              </Field>
              <Field label="Description" required>
                <textarea className="input-glass" rows={5} value={form.description} onChange={e => update('description', e.target.value)} required style={{ resize: 'vertical', fontFamily: 'DM Sans, sans-serif' }} />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Category">
                  <select className="input-glass" value={form.category} onChange={e => update('category', e.target.value)} style={{ cursor: 'pointer' }}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Status">
                  <select className="input-glass" value={form.status} onChange={e => update('status', e.target.value)} style={{ cursor: 'pointer' }}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </Field>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Start Date & Time" required>
                  <input type="datetime-local" className="input-glass" value={form.date} onChange={e => update('date', e.target.value)} required />
                </Field>
                <Field label="End Date & Time">
                  <input type="datetime-local" className="input-glass" value={form.endDate} onChange={e => update('endDate', e.target.value)} />
                </Field>
              </div>
              <Field label="Venue" required>
                <input className="input-glass" value={form.venue} onChange={e => update('venue', e.target.value)} required />
              </Field>
              <Field label="Banner URL">
                <input className="input-glass" value={form.banner} onChange={e => update('banner', e.target.value)} />
              </Field>
              <Field label="Tags (comma-separated)">
                <input className="input-glass" value={form.tags} onChange={e => update('tags', e.target.value)} />
              </Field>
              <Field label="Prizes">
                <textarea className="input-glass" rows={3} value={form.prizes} onChange={e => update('prizes', e.target.value)} style={{ resize: 'vertical', fontFamily: 'DM Sans, sans-serif' }} />
              </Field>
            </motion.div>
          )}

          {activeTab === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '28px' }}>
              <FormBuilder fields={formFields} onChange={setFormFields} />
            </motion.div>
          )}

          {activeTab === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(16px)', border: '1px solid var(--glass-border)', borderRadius: 20, padding: '28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Capacity" required>
                  <input type="number" className="input-glass" min="1" value={form.capacity} onChange={e => update('capacity', e.target.value)} required />
                </Field>
                <Field label="Entry Fee (₹)">
                  <input type="number" className="input-glass" min="0" value={form.fees} onChange={e => update('fees', e.target.value)} />
                </Field>
              </div>
              <Field label="Registration Deadline">
                <input type="datetime-local" className="input-glass" value={form.registrationDeadline} onChange={e => update('registrationDeadline', e.target.value)} />
              </Field>
            </motion.div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            <button type="button" onClick={() => setActiveTab(Math.max(0, activeTab - 1))} disabled={activeTab === 0} className="btn-ghost" style={{ padding: '11px 22px', opacity: activeTab === 0 ? 0.4 : 1 }}>
              ← Previous
            </button>
            {activeTab < 2 ? (
              <button type="button" onClick={() => setActiveTab(activeTab + 1)} className="btn-primary" style={{ padding: '11px 22px' }}>Next →</button>
            ) : (
              <motion.button type="submit" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} disabled={loading} className="btn-primary" style={{ padding: '11px 32px', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Saving...' : '💾 Save Changes'}
              </motion.button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEventPage;
