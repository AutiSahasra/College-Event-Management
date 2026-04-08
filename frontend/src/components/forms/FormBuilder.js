import React, { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Trash2, GripVertical, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const FIELD_TYPES = [
  { value: 'text', label: 'Short Text' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'date', label: 'Date' },
];

const FormBuilder = ({ fields = [], onChange }) => {
  const [newOption, setNewOption] = useState({});

  const addField = () => {
    const field = {
      id: uuidv4(),
      type: 'text',
      label: 'New Field',
      placeholder: '',
      required: false,
      options: [],
    };
    onChange([...fields, field]);
  };

  const removeField = (id) => {
    onChange(fields.filter(f => f.id !== id));
  };

  const updateField = (id, updates) => {
    onChange(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const addOption = (fieldId) => {
    const opt = newOption[fieldId]?.trim();
    if (!opt) return;
    const field = fields.find(f => f.id === fieldId);
    updateField(fieldId, { options: [...(field.options || []), opt] });
    setNewOption(prev => ({ ...prev, [fieldId]: '' }));
  };

  const removeOption = (fieldId, optIndex) => {
    const field = fields.find(f => f.id === fieldId);
    updateField(fieldId, { options: field.options.filter((_, i) => i !== optIndex) });
  };

  const needsOptions = (type) => ['select', 'radio', 'checkbox'].includes(type);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: 0 }}>
          Registration Form Fields
        </h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={addField}
          className="btn-primary"
          style={{ padding: '8px 14px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Plus size={14} /> Add Field
        </motion.button>
      </div>

      {fields.length === 0 && (
        <div style={{
          padding: 32, textAlign: 'center',
          border: '2px dashed var(--glass-border)', borderRadius: 12,
          color: 'var(--text-muted)', fontSize: 14, fontFamily: 'DM Sans, sans-serif',
        }}>
          No custom fields yet. Click "Add Field" to build your registration form.
        </div>
      )}

      <Reorder.Group axis="y" values={fields} onReorder={onChange} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <AnimatePresence>
          {fields.map((field) => (
            <Reorder.Item key={field.id} value={field}>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{
                  background: 'var(--glass-bg)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 12,
                  padding: '16px',
                  cursor: 'default',
                }}
              >
                {/* Field header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div style={{ cursor: 'grab', color: 'var(--text-muted)' }}>
                    <GripVertical size={16} />
                  </div>

                  <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Label</label>
                      <input
                        className="input-glass"
                        value={field.label}
                        onChange={e => updateField(field.id, { label: e.target.value })}
                        style={{ fontSize: 13, padding: '8px 12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</label>
                      <select
                        className="input-glass"
                        value={field.type}
                        onChange={e => updateField(field.id, { type: e.target.value, options: [] })}
                        style={{ fontSize: 13, padding: '8px 12px', cursor: 'pointer' }}
                      >
                        {FIELD_TYPES.map(t => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={e => updateField(field.id, { required: e.target.checked })}
                        style={{ accentColor: '#6366f1' }}
                      />
                      Required
                    </label>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => removeField(field.id)}
                      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#f87171' }}
                    >
                      <Trash2 size={14} />
                    </motion.button>
                  </div>
                </div>

                {/* Placeholder */}
                {!needsOptions(field.type) && (
                  <input
                    className="input-glass"
                    placeholder="Placeholder text (optional)"
                    value={field.placeholder}
                    onChange={e => updateField(field.id, { placeholder: e.target.value })}
                    style={{ fontSize: 13, padding: '8px 12px' }}
                  />
                )}

                {/* Options for select/radio/checkbox */}
                {needsOptions(field.type) && (
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', marginBottom: 8 }}>Options:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      {field.options?.map((opt, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: 4,
                          background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)',
                          borderRadius: 20, padding: '4px 10px',
                        }}>
                          <span style={{ fontSize: 12, color: '#818cf8', fontFamily: 'DM Sans, sans-serif' }}>{opt}</span>
                          <button onClick={() => removeOption(field.id, i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#818cf8', lineHeight: 1, padding: 0, marginLeft: 2 }}>×</button>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="input-glass"
                        placeholder="Add option..."
                        value={newOption[field.id] || ''}
                        onChange={e => setNewOption(prev => ({ ...prev, [field.id]: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addOption(field.id))}
                        style={{ fontSize: 13, padding: '8px 12px', flex: 1 }}
                      />
                      <button
                        onClick={() => addOption(field.id)}
                        style={{ padding: '8px 16px', background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', borderRadius: 10, cursor: 'pointer', color: '#818cf8', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
    </div>
  );
};

export default FormBuilder;
