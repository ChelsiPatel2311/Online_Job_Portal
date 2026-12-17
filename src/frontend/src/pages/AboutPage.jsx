import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

const teamMembers = [
 { name: 'Placement Cell', role: 'Campus Coordinator', icon: '' },
 { name: 'HR Department', role: 'Recruiter Support', icon: '' },
 { name: 'Tech Team', role: 'Platform Development', icon: '' },
];

const AboutPage = () => {
 return (
 <>
 <Navbar />
 <main>
 {/* Hero */}
 <section
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 padding: '80px 20px',
 textAlign: 'center',
 color: 'white',
 }}
 >
 <div className="container">
 <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: '800', marginBottom: '16px' }}>
 About JobPortal
 </h1>
 <p style={{ fontSize: '18px', opacity: 0.9, maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
 Bridging the gap between talent and opportunity — one connection at a time.
 </p>
 </div>
 </section>

 {/* Mission & Vision */}
 <section style={{ padding: '80px 20px', background: '#f8f9ff' }}>
 <div className="container" style={{ maxWidth: '900px' }}>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
 <div
 style={{
 background: 'white',
 padding: '32px',
 borderRadius: '16px',
 boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
 borderTop: '4px solid #667eea',
 }}
 >
 <div style={{ fontSize: '40px', marginBottom: '16px' }}></div>
 <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '12px', color: '#1a1a2e' }}>
 Our Mission
 </h2>
 <p style={{ color: '#666', lineHeight: '1.7', fontSize: '15px' }}>
 JobPortal is dedicated to connecting students, job seekers, and recruiters to create meaningful career
 opportunities. We believe in empowering individuals to find their dream jobs and helping organizations
 build talented teams.
 </p>
 </div>

 <div
 style={{
 background: 'white',
 padding: '32px',
 borderRadius: '16px',
 boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
 borderTop: '4px solid #764ba2',
 }}
 >
 <div style={{ fontSize: '40px', marginBottom: '16px' }}></div>
 <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '12px', color: '#1a1a2e' }}>
 Our Vision
 </h2>
 <p style={{ color: '#666', lineHeight: '1.7', fontSize: '15px' }}>
 To become the most trusted and comprehensive job portal platform in India that bridges the gap between
 talent and opportunity, with a special focus on campus placements and fresh graduates.
 </p>
 </div>
 </div>
 </div>
 </section>

 {/* What We Offer */}
 <section style={{ padding: '80px 20px', background: 'white' }}>
 <div className="container" style={{ maxWidth: '900px' }}>
 <h2
 style={{
 textAlign: 'center',
 fontSize: '32px',
 fontWeight: '800',
 color: '#1a1a2e',
 marginBottom: '48px',
 }}
 >
 What We Offer
 </h2>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
 {[
 { icon: '', title: 'Job Listings', desc: 'Comprehensive job listings across multiple industries and locations.' },
 { icon: '', title: 'Profile Builder', desc: 'Advanced multi-step profile creation with skill showcase and resume upload.' },
 { icon: '', title: 'Real-Time Alerts', desc: 'Instant notifications for new jobs, application updates, and interviews.' },
 { icon: '', title: 'Verified Recruiters', desc: 'All recruiters are verified by our admin team for your safety.' },
 { icon: '', title: 'Campus Placement', desc: 'Dedicated module for campus placement drives and student management.' },
 { icon: '', title: 'Learning Resources', desc: 'Curated learning materials, interview prep guides, and skill development.' },
 ].map((item, i) => (
 <div
 key={i}
 style={{
 padding: '24px',
 borderRadius: '12px',
 border: '1px solid #e8eaf0',
 transition: 'all 0.3s ease',
 }}
 onMouseEnter={(e) => {
 e.currentTarget.style.boxShadow = '0 8px 24px rgba(102,126,234,0.15)';
 e.currentTarget.style.borderColor = '#667eea';
 }}
 onMouseLeave={(e) => {
 e.currentTarget.style.boxShadow = 'none';
 e.currentTarget.style.borderColor = '#e8eaf0';
 }}
 >
 <div style={{ fontSize: '32px', marginBottom: '12px' }}>{item.icon}</div>
 <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px', color: '#1a1a2e' }}>
 {item.title}
 </h3>
 <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6' }}>{item.desc}</p>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* Contact Info */}
 <section style={{ padding: '80px 20px', background: '#f8f9ff' }}>
 <div className="container" style={{ maxWidth: '700px', textAlign: 'center' }}>
 <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#1a1a2e', marginBottom: '16px' }}>
 Get In Touch
 </h2>
 <p style={{ color: '#666', marginBottom: '40px', fontSize: '16px' }}>
 Have questions? We'd love to hear from you.
 </p>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
 {[
 { icon: '', label: 'Email', value: 'info@jobportal.com' },
 { icon: '', label: 'Phone', value: '+91 9999 9999 99' },
 { icon: '', label: 'Address', value: 'Uka Tarsadia University, Bardoli, Gujarat' },
 ].map((contact, i) => (
 <div
 key={i}
 style={{
 background: 'white',
 padding: '24px',
 borderRadius: '12px',
 boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
 }}
 >
 <div style={{ fontSize: '32px', marginBottom: '12px' }}>{contact.icon}</div>
 <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase' }}>
 {contact.label}
 </div>
 <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '14px' }}>{contact.value}</div>
 </div>
 ))}
 </div>
 </div>
 </section>
 </main>
 <Footer />
 </>
 );
};

export default AboutPage;
