import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import axiosInstance from '../../utils/axiosInstance';
import { getResumeUrl } from '../../utils/helpers';

const JobApply = ({ job, isOpen, onClose, onSuccess }) => {
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [profileResume, setProfileResume] = useState('');
  const [loadingResume, setLoadingResume] = useState(true);

  // Fetch candidate's stored resume URL from their profile on open
  useEffect(() => {
    if (!isOpen) return;
    const fetchResume = async () => {
      setLoadingResume(true);
      try {
        // Try jobseeker profile first, then student
        let res;
        try {
          res = await axiosInstance.get('/profile/jobseeker');
        } catch {
          res = await axiosInstance.get('/profile/student');
        }
        const profileData = res?.data?.data;
        setProfileResume(profileData?.resumeUrl || '');
      } catch {
        setProfileResume('');
      } finally {
        setLoadingResume(false);
      }
    };
    fetchResume();
  }, [isOpen]);

  const handleSubmit = async () => {
    setError('');
    if (!profileResume) {
      setError('No resume found. Please upload your resume from the Update Profile section first.');
      return;
    }
    try {
      setLoading(true);
      await axiosInstance.post('/applications', {
        jobId:     job._id,
        resumeUrl: profileResume,
      });
      onSuccess && onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', border: '2px solid #e1e4e8', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div style={{ maxWidth: '460px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' }}>
          Apply for {job?.title}
        </h2>
        <p style={{ color: '#667eea', fontSize: '13px', fontWeight: '600', marginBottom: '24px' }}>
          {job?.companyName} — {job?.location}
        </p>

        {error && (
          <div style={{ background: '#ffebee', color: '#c62828', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {/* Resume preview */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', color: '#333', marginBottom: '8px' }}>
            Resume
          </label>

          {loadingResume ? (
            <div style={{ padding: '14px', background: '#f8f9ff', borderRadius: '8px', color: '#999', fontSize: '13px' }}>
              Loading your resume…
            </div>
          ) : profileResume ? (
            <div style={{ background: '#e8f5e9', border: '1px solid #a5d6a7', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '22px' }}>📄</span>
                <div>
                  <div style={{ fontWeight: '700', color: '#1b5e20', fontSize: '13px' }}>
                    {profileResume.split('/').pop()}
                  </div>
                  <div style={{ color: '#555', fontSize: '11px' }}>Your profile resume will be submitted</div>
                </div>
              </div>
              <a
                href={getResumeUrl(profileResume)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ background: '#28a745', color: 'white', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', textDecoration: 'none', whiteSpace: 'nowrap' }}
              >
                Preview
              </a>
            </div>
          ) : (
            <div style={{ background: '#fff3e0', border: '1px solid #ffcc02', borderRadius: '8px', padding: '14px 16px', fontSize: '13px', color: '#e65100' }}>
              ⚠️ No resume found on your profile. Please go to <strong>Update Profile → Resume Upload</strong> to add your resume before applying.
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: '11px', background: '#e1e4e8', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || loadingResume || !profileResume}
            style={{
              flex: 2, padding: '11px',
              background: (loading || loadingResume || !profileResume) ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white', border: 'none', borderRadius: '8px',
              cursor: (loading || loadingResume || !profileResume) ? 'not-allowed' : 'pointer',
              fontWeight: '700', fontSize: '14px',
            }}
          >
            {loading ? 'Submitting…' : '✓ Submit Application'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default JobApply;
