import React from 'react';

const STEPS = ['Template', 'Personal Info', 'Education', 'Experience', 'Skills', 'Projects', 'Certifications'];

const StepProgressBar = ({ currentStep }) => (
  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '28px', overflowX: 'auto', paddingBottom: '4px' }}>
    {STEPS.map((label, i) => {
      const done    = i < currentStep;
      const active  = i === currentStep;
      const color   = done || active ? '#667eea' : '#e1e4e8';
      const textCol = active ? '#667eea' : done ? '#28a745' : '#999';
      return (
        <React.Fragment key={i}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: done ? '#28a745' : active ? '#667eea' : '#e1e4e8',
              color: done || active ? 'white' : '#999',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: '700', fontSize: '13px', flexShrink: 0,
              border: active ? '3px solid #764ba2' : 'none',
              transition: 'all 0.3s',
            }}>
              {done ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: '10px', color: textCol, fontWeight: active ? '700' : '500', marginTop: '4px', textAlign: 'center', whiteSpace: 'nowrap' }}>
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div style={{ flex: 1, height: '3px', background: done ? '#28a745' : '#e1e4e8', minWidth: '16px', transition: 'background 0.3s', marginBottom: '16px' }} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default StepProgressBar;