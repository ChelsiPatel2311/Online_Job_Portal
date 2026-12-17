import React from 'react';

const TEMPLATES = [
  { id: 'template1', name: 'Classic Professional', desc: 'Traditional single-column, navy headings', color: '#1a237e', bg: '#e8eaf6' },
  { id: 'template2', name: 'Modern Split',         desc: 'Two-column with dark sidebar',            color: '#2d3748', bg: '#edf2f7' },
  { id: 'template3', name: 'Creative Accent',      desc: 'Teal accent bar, progress skill bars',    color: '#00897b', bg: '#e0f2f1' },
  { id: 'template4', name: 'Minimal Clean',        desc: 'Ultra-minimal, typography-focused',       color: '#333',    bg: '#f5f5f5' },
];

const TemplateSelector = ({ selected, onSelect }) => (
  <div>
    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1a1a2e', marginBottom: '16px' }}>Choose a Template</h3>
    <div className="rb-template-grid">
      {TEMPLATES.map(t => {
        const isSelected = selected === t.id;
        return (
          <div
            key={t.id}
            onClick={() => onSelect(t.id)}
            style={{
              border: `3px solid ${isSelected ? t.color : '#e1e4e8'}`,
              borderRadius: '12px', padding: '20px', cursor: 'pointer',
              background: isSelected ? t.bg : 'white',
              transition: 'all 0.2s',
              position: 'relative',
            }}
          >
            {isSelected && (
              <span style={{ position: 'absolute', top: '10px', right: '10px', background: t.color, color: 'white', borderRadius: '10px', padding: '2px 10px', fontSize: '11px', fontWeight: '700' }}>
                Selected
              </span>
            )}
            {/* Mini preview */}
            <div style={{ background: t.color, borderRadius: '6px', padding: '10px', marginBottom: '12px', minHeight: '80px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ background: 'rgba(255,255,255,0.9)', height: '8px', borderRadius: '4px', width: '60%' }} />
              <div style={{ background: 'rgba(255,255,255,0.6)', height: '5px', borderRadius: '4px', width: '40%' }} />
              <div style={{ background: 'rgba(255,255,255,0.4)', height: '4px', borderRadius: '4px', width: '80%', marginTop: '6px' }} />
              <div style={{ background: 'rgba(255,255,255,0.4)', height: '4px', borderRadius: '4px', width: '70%' }} />
              <div style={{ background: 'rgba(255,255,255,0.4)', height: '4px', borderRadius: '4px', width: '75%' }} />
            </div>
            <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '14px', marginBottom: '4px' }}>{t.name}</div>
            <div style={{ color: '#666', fontSize: '12px' }}>{t.desc}</div>
          </div>
        );
      })}
    </div>
  </div>
);

export default TemplateSelector;