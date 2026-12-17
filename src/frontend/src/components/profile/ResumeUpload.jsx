import React, { useState } from 'react';
import { validateUrl } from '../../utils/validators';

const ResumeUpload = ({ onNext, initialValues = {}, loading = false }) => {
  const [linkedinUrl,  setLinkedinUrl]  = useState(initialValues.linkedinUrl  || '');
  const [githubUrl,    setGithubUrl]    = useState(initialValues.githubUrl    || '');
  const [portfolioUrl, setPortfolioUrl] = useState(initialValues.portfolioUrl || '');
  const [urlErrors,    setUrlErrors]    = useState({});

  const inputStyle = (hasErr = false) => ({
    width: '100%',
    border: `2px solid ${hasErr ? '#ff4444' : '#e1e4e8'}`,
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  });

  const handleSubmit = () => {
    const errs = {};
    if (linkedinUrl  && !validateUrl(linkedinUrl).isValid)  errs.linkedinUrl  = 'Please enter a valid LinkedIn URL';
    if (githubUrl    && !validateUrl(githubUrl).isValid)    errs.githubUrl    = 'Please enter a valid GitHub URL';
    if (portfolioUrl && !validateUrl(portfolioUrl).isValid) errs.portfolioUrl = 'Please enter a valid portfolio URL';

    if (Object.keys(errs).length > 0) { setUrlErrors(errs); return; }
    setUrlErrors({});
    onNext({ linkedinUrl, githubUrl, portfolioUrl });
  };

  return (
    <div>
      <p style={{
        color: '#666', fontSize: '14px', marginBottom: '24px',
        background: '#f0f4ff', padding: '12px 16px', borderRadius: '8px',
        border: '1px solid #c5cae9',
      }}>
        Add your online profiles so recruiters can learn more about you. All fields are optional.
      </p>

      {/* LinkedIn */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '6px', color: '#333' }}>
          LinkedIn URL
        </label>
        <input
          type="url"
          value={linkedinUrl}
          onChange={(e) => { setLinkedinUrl(e.target.value); setUrlErrors((p) => ({ ...p, linkedinUrl: '' })); }}
          placeholder="https://linkedin.com/in/yourprofile"
          style={inputStyle(!!urlErrors.linkedinUrl)}
          onFocus={(e) => e.target.style.borderColor = '#0077b5'}
          onBlur={(e)  => e.target.style.borderColor = urlErrors.linkedinUrl ? '#ff4444' : '#e1e4e8'}
        />
        {urlErrors.linkedinUrl && (
          <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{urlErrors.linkedinUrl}</div>
        )}
      </div>

      {/* GitHub */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '6px', color: '#333' }}>
          GitHub URL
        </label>
        <input
          type="url"
          value={githubUrl}
          onChange={(e) => { setGithubUrl(e.target.value); setUrlErrors((p) => ({ ...p, githubUrl: '' })); }}
          placeholder="https://github.com/yourusername"
          style={inputStyle(!!urlErrors.githubUrl)}
          onFocus={(e) => e.target.style.borderColor = '#333'}
          onBlur={(e)  => e.target.style.borderColor = urlErrors.githubUrl ? '#ff4444' : '#e1e4e8'}
        />
        {urlErrors.githubUrl && (
          <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{urlErrors.githubUrl}</div>
        )}
      </div>

      {/* Portfolio */}
      <div style={{ marginBottom: '32px' }}>
        <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', marginBottom: '6px', color: '#333' }}>
          Portfolio URL
        </label>
        <input
          type="url"
          value={portfolioUrl}
          onChange={(e) => { setPortfolioUrl(e.target.value); setUrlErrors((p) => ({ ...p, portfolioUrl: '' })); }}
          placeholder="https://yourportfolio.com"
          style={inputStyle(!!urlErrors.portfolioUrl)}
          onFocus={(e) => e.target.style.borderColor = '#ff6b6b'}
          onBlur={(e)  => e.target.style.borderColor = urlErrors.portfolioUrl ? '#ff4444' : '#e1e4e8'}
        />
        {urlErrors.portfolioUrl && (
          <div style={{ color: '#ff4444', fontSize: '12px', marginTop: '4px' }}>{urlErrors.portfolioUrl}</div>
        )}
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        style={{
          background: loading ? '#ccc' : 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
          color: 'white', border: 'none', padding: '14px 40px',
          borderRadius: '8px', fontWeight: '700', fontSize: '16px',
          cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s ease',
        }}
      >
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '16px', height: '16px', border: '2px solid white',
              borderTopColor: 'transparent', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', display: 'inline-block',
            }} />
            Saving Profile...
          </span>
        ) : '✓ Complete Profile'}
      </button>
    </div>
  );
};

export default ResumeUpload;
