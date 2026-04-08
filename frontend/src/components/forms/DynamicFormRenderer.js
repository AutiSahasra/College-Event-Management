import React from 'react';

const DynamicFormRenderer = ({ fields = [], values = {}, onChange }) => {
  const handleChange = (fieldId, value) => {
    onChange({ ...values, [fieldId]: value });
  };

  if (fields.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ paddingBottom: 12, borderBottom: '1px solid var(--glass-border)' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', margin: 0 }}>
          Additional Information
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif', marginTop: 4 }}>
          Please fill in the required details below.
        </p>
      </div>

      {fields.map((field) => (
        <div key={field.id}>
          <label style={{
            display: 'block',
            fontFamily: 'DM Sans, sans-serif',
            fontWeight: 600,
            fontSize: 13,
            color: 'var(--text-primary)',
            marginBottom: 8,
          }}>
            {field.label}
            {field.required && <span style={{ color: '#f87171', marginLeft: 4 }}>*</span>}
          </label>

          {field.type === 'textarea' && (
            <textarea
              className="input-glass"
              placeholder={field.placeholder}
              value={values[field.id] || ''}
              onChange={e => handleChange(field.id, e.target.value)}
              required={field.required}
              rows={4}
              style={{ resize: 'vertical', fontFamily: 'DM Sans, sans-serif', fontSize: 14 }}
            />
          )}

          {['text', 'email', 'number', 'date'].includes(field.type) && (
            <input
              type={field.type}
              className="input-glass"
              placeholder={field.placeholder}
              value={values[field.id] || ''}
              onChange={e => handleChange(field.id, e.target.value)}
              required={field.required}
            />
          )}

          {field.type === 'select' && (
            <select
              className="input-glass"
              value={values[field.id] || ''}
              onChange={e => handleChange(field.id, e.target.value)}
              required={field.required}
              style={{ cursor: 'pointer' }}
            >
              <option value="">Select an option...</option>
              {field.options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          )}

          {field.type === 'radio' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {field.options?.map(opt => (
                <label key={opt} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  cursor: 'pointer',
                  padding: '10px 14px',
                  background: values[field.id] === opt ? 'rgba(99,102,241,0.1)' : 'var(--glass-bg)',
                  border: `1px solid ${values[field.id] === opt ? 'rgba(99,102,241,0.5)' : 'var(--glass-border)'}`,
                  borderRadius: 10,
                  transition: 'all 0.2s ease',
                }}>
                  <input
                    type="radio"
                    name={field.id}
                    value={opt}
                    checked={values[field.id] === opt}
                    onChange={() => handleChange(field.id, opt)}
                    style={{ accentColor: '#6366f1' }}
                  />
                  <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-primary)' }}>{opt}</span>
                </label>
              ))}
            </div>
          )}

          {field.type === 'checkbox' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {field.options?.map(opt => {
                const checked = Array.isArray(values[field.id]) && values[field.id].includes(opt);
                return (
                  <label key={opt} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    cursor: 'pointer',
                    padding: '10px 14px',
                    background: checked ? 'rgba(99,102,241,0.1)' : 'var(--glass-bg)',
                    border: `1px solid ${checked ? 'rgba(99,102,241,0.5)' : 'var(--glass-border)'}`,
                    borderRadius: 10,
                    transition: 'all 0.2s ease',
                  }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const current = Array.isArray(values[field.id]) ? values[field.id] : [];
                        handleChange(field.id, checked ? current.filter(v => v !== opt) : [...current, opt]);
                      }}
                      style={{ accentColor: '#6366f1' }}
                    />
                    <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: 'var(--text-primary)' }}>{opt}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default DynamicFormRenderer;
