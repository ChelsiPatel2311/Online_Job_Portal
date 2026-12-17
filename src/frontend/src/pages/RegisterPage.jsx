import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Register from '../components/auth/Register';

const RegisterPage = () => {
 const navigate = useNavigate();
 const [successMsg, setSuccessMsg] = useState('');

 const handleSuccess = () => {
 setSuccessMsg(' Account created successfully! Redirecting to login...');
 setTimeout(() => {
 navigate('/login');
 }, 2000);
 };

 return (
 <>
 {successMsg && (
 <div style={{
 position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
 background: 'linear-gradient(135deg, #28a745, #20c997)',
 color: 'white', padding: '14px 28px', borderRadius: '10px',
 boxShadow: '0 8px 24px rgba(40,167,69,0.4)',
 fontWeight: '700', fontSize: '15px', zIndex: 99999,
 animation: 'slideDown 0.3s ease',
 }}>
 {successMsg}
 </div>
 )}
 <Register onSuccess={handleSuccess} />
 </>
 );
};

export default RegisterPage;
