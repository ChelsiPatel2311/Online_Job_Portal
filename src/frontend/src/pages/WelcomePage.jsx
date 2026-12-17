import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { useAuth } from '../hooks/useAuth';

const WelcomePage = () => {
 const { user } = useAuth();

 return (
 <>
 <Navbar />
 <main style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
 <div style={{ textAlign: 'center', padding: '40px', maxWidth: '600px' }}>
 <h1 style={{ fontSize: '48px', marginBottom: '20px', fontWeight: 'bold' }}>
 Welcome, {user?.fullName}! 
 </h1>
 <p style={{ fontSize: '18px', color: '#666', marginBottom: '30px', lineHeight: '1.6' }}>
 Thank you for joining JobPortal! Let's get you started on your journey to finding the perfect opportunity.
 </p>
 
 <div style={{ marginBottom: '30px' }}>
 {user?.role === 'student' || user?.role === 'jobseeker' ? (
 <>
 <p style={{ fontSize: '16px', marginBottom: '15px', fontWeight: '600' }}>Your next step:</p>
 <a href="/create-profile" style={{
 display: 'inline-block',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 padding: '12px 30px',
 borderRadius: '8px',
 textDecoration: 'none',
 fontWeight: '600',
 }}>
 Complete Your Profile
 </a>
 </>
 ) : user?.role === 'recruiter' ? (
 <>
 <p style={{ fontSize: '16px', marginBottom: '15px', fontWeight: '600' }}>Your next step:</p>
 <a href="/recruiter-dashboard" style={{
 display: 'inline-block',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 padding: '12px 30px',
 borderRadius: '8px',
 textDecoration: 'none',
 fontWeight: '600',
 }}>
 Go to Dashboard
 </a>
 </>
 ) : null}
 </div>

 <div style={{ background: '#f0f0f0', padding: '20px', borderRadius: '8px', textAlign: 'left' }}>
 <h3 style={{ marginBottom: '15px', fontWeight: '600' }}>Quick Tips:</h3>
 <ul style={{ lineHeight: '1.8', color: '#666' }}>
 <li> Complete your profile with detailed information</li>
 <li> Upload a professional resume</li>
 <li> Add your skills and certifications</li>
 <li> Start applying for your dream jobs</li>
 </ul>
 </div>
 </div>
 </main>
 <Footer />
 </>
 );
};

export default WelcomePage;
