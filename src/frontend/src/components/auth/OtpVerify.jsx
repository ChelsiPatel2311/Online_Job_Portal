import React from 'react';

const OtpVerify = ({ email, onVerify, loading }) => {
  const [otp, setOtp] = React.useState('');

  const handleSubmit = () => {
    if (otp.length === 6) {
      onVerify(otp);
    }
  };

  return (
    <div className="modal-content" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <div className="modal-header">
        <h2>Verify Email</h2>
      </div>
      <div className="modal-body">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}></div>
          <p>Verification code sent to {email}</p>
        </div>
        <div className="otp-input-container">
          {[...Array(6)].map((_, i) => (
            <input
              key={i}
              type="text"
              maxLength="1"
              className="otp-input"
              value={otp[i] || ''}
              onChange={(e) => {
                if (e.target.value && !/[0-9]/.test(e.target.value)) return;
                const newOtp = otp.split('');
                newOtp[i] = e.target.value;
                setOtp(newOtp.join(''));
                if (e.target.value && i < 5) {
                  document.querySelectorAll('.otp-input')[i + 1]?.focus();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !otp[i] && i > 0) {
                  document.querySelectorAll('.otp-input')[i - 1]?.focus();
                }
              }}
            />
          ))}
        </div>
      </div>
      <div className="modal-footer">
        <button className="modal-btn modal-btn-confirm" onClick={handleSubmit} disabled={otp.length !== 6 || loading}>
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </div>
    </div>
  );
};

export default OtpVerify;
