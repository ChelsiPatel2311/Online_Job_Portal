import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import axiosInstance from '../utils/axiosInstance';

const companies = [
 { name: 'Google', logo: '' },
 { name: 'Microsoft', logo: '' },
 { name: 'Amazon', logo: '' },
 { name: 'Apple', logo: '' },
 { name: 'Meta', logo: '' },
 { name: 'IBM', logo: '' },
 { name: 'TCS', logo: '' },
 { name: 'Infosys', logo: '' },
 { name: 'Wipro', logo: '' },
 { name: 'Accenture', logo: '' },
];

const features = [
 {
 icon: '',
 title: 'Smart Job Matching',
 desc: 'AI-powered matching connects you with the most relevant opportunities based on your skills and experience.',
 },
 {
 icon: '',
 title: 'Secure & Verified',
 desc: 'All recruiters are verified. Your data is protected with industry-standard security protocols.',
 },
 {
 icon: '',
 title: 'Real-Time Alerts',
 desc: 'Get instant notifications for new jobs, application updates, and interview schedules.',
 },
 {
 icon: '',
 title: 'Campus Placement',
 desc: 'Dedicated campus placement module connecting colleges with top recruiters for drive management.',
 },
 {
 icon: '',
 title: 'Learning Resources',
 desc: 'Access curated learning materials, interview prep guides, and skill development resources.',
 },
 {
 icon: '',
 title: 'Track Applications',
 desc: 'Monitor all your job applications in one place with real-time status updates.',
 },
];

// ── Company logos ─────────────────────────────────────────────────────────────
// Known brands resolve to their public logo; anything else falls back to a
// styled initials badge (and can pass a `website` from the API to get a logo).
const DOMAIN_BY_NAME = {
 google: 'google.com', microsoft: 'microsoft.com', amazon: 'amazon.com', apple: 'apple.com',
 meta: 'meta.com', ibm: 'ibm.com', tcs: 'tcs.com', infosys: 'infosys.com',
 wipro: 'wipro.com', accenture: 'accenture.com',
};

const domainFromUrl = (url) => {
 try {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return host.includes('.') ? host : '';
 } catch (e) {
  return '';
 }
};

const CompanyLogo = ({ name, domain }) => {
 const [failed, setFailed] = useState(false);
 const logoUrl = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : '';

 if (logoUrl && !failed) {
  return (
   <img
    src={logoUrl}
    alt={`${name} logo`}
    onError={() => setFailed(true)}
    style={{ width: '46px', height: '46px', objectFit: 'contain', margin: '0 auto 8px' }}
   />
  );
 }

 return (
  <div
   style={{
    width: '46px', height: '46px', borderRadius: '50%', margin: '0 auto 8px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '800', fontSize: '20px',
   }}
  >
   {(name || '?').charAt(0).toUpperCase()}
  </div>
 );
};

const fallbackStats = [
 { value: '10,000+', label: 'Active Jobs' },
 { value: '50,000+', label: 'Registered Users' },
 { value: '2,000+', label: 'Companies' },
 { value: '15,000+', label: 'Placements' },
];

const HomePage = () => {
 const navigate = useNavigate();
 const [searchQuery, setSearchQuery] = useState('');
 const [stats, setStats] = useState(fallbackStats);
 const [extraCompanies, setExtraCompanies] = useState([]);

 const displayCompanies = [...extraCompanies, ...companies];

 // Live landing-page counters + company list; demo values stay if the API is down.
 useEffect(() => {
  let cancelled = false;

  axiosInstance
   .get('/stats/home')
   .then((res) => {
    if (cancelled) return;
    const d = res.data && res.data.data;
    if (!d) return;

    const fmt = (n) => `${Number(n || 0).toLocaleString('en-IN')}+`;
    setStats([
     { value: fmt(d.activeJobs),      label: 'Active Jobs' },
     { value: fmt(d.registeredUsers), label: 'Registered Users' },
     { value: fmt(d.companies),       label: 'Companies' },
     { value: fmt(d.placements),      label: 'Placements' },
    ]);

    const known = new Set(companies.map((c) => c.name.toLowerCase()));
    setExtraCompanies(
     (d.companyNames || [])
      .filter((c) => c && c.name && !known.has(String(c.name).toLowerCase()))
      .slice(0, 4)
      .map((c) => ({ name: c.name, website: c.website || '' }))
    );
   })
   .catch(() => { /* API unreachable — keep the fallback numbers */ });

  return () => { cancelled = true; };
 }, []);

 const handleSearch = (e) => {
 e.preventDefault();
 navigate(`/jobs${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`);
 };

 return (
 <>
 <Navbar />
 <main>
 {/* Hero Section */}
 <section
 style={{
 background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
 color: 'white',
 padding: '100px 20px',
 textAlign: 'center',
 position: 'relative',
 overflow: 'hidden',
 }}
 >
 <div
 style={{
 position: 'absolute',
 top: 0,
 left: 0,
 right: 0,
 bottom: 0,
 background:
 'radial-gradient(circle at 20% 50%, rgba(102,126,234,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(118,75,162,0.15) 0%, transparent 50%)',
 }}
 />
 <div className="container" style={{ position: 'relative', zIndex: 1 }}>
 <div
 style={{
 display: 'inline-block',
 background: 'rgba(102,126,234,0.2)',
 border: '1px solid rgba(102,126,234,0.4)',
 borderRadius: '20px',
 padding: '6px 16px',
 fontSize: '13px',
 marginBottom: '20px',
 color: '#a5b4fc',
 }}
 >
 India's Most Trusted Job Portal
 </div>
 <h1
 style={{
 fontSize: 'clamp(32px, 6vw, 60px)',
 marginBottom: '20px',
 fontWeight: '800',
 lineHeight: '1.2',
 background: 'linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%)',
 WebkitBackgroundClip: 'text',
 WebkitTextFillColor: 'transparent',
 }}
 >
 Find Your Dream Job Today
 </h1>
 <p
 style={{
 fontSize: 'clamp(16px, 2.5vw, 22px)',
 marginBottom: '50px',
 color: '#94a3b8',
 maxWidth: '600px',
 margin: '0 auto 50px',
 lineHeight: '1.6',
 }}
 >
 Connecting Students, Job Seekers and Recruiters — Your career journey starts here.
 </p>

 {/* Search Bar */}
 <form
 onSubmit={handleSearch}
 style={{
 maxWidth: '600px',
 margin: '0 auto 40px',
 display: 'flex',
 gap: '0',
 background: 'white',
 borderRadius: '12px',
 padding: '6px',
 boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
 }}
 >
 <input
 type="text"
 placeholder="Search jobs, skills, companies..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 style={{
 flex: 1,
 border: 'none',
 padding: '14px 20px',
 outline: 'none',
 fontSize: '15px',
 borderRadius: '8px',
 color: '#333',
 background: 'transparent',
 }}
 />
 <button
 type="submit"
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 padding: '14px 28px',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '700',
 fontSize: '15px',
 whiteSpace: 'nowrap',
 transition: 'all 0.3s ease',
 }}
 >
 Search
 </button>
 </form>

 <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
 <button
 onClick={() => navigate('/register')}
 style={{
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 padding: '14px 32px',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '700',
 fontSize: '15px',
 transition: 'all 0.3s ease',
 }}
 >
 Get Started Free
 </button>
 <button
 onClick={() => navigate('/jobs')}
 style={{
 background: 'transparent',
 color: 'white',
 border: '2px solid rgba(255,255,255,0.3)',
 padding: '14px 32px',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '700',
 fontSize: '15px',
 transition: 'all 0.3s ease',
 }}
 >
 Browse Jobs
 </button>
 </div>
 </div>
 </section>

 {/* Stats Section */}
 <section style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px' }}>
 <div
 className="container"
 style={{
 display: 'grid',
 gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
 gap: '20px',
 textAlign: 'center',
 }}
 >
 {stats.map((stat, i) => (
 <div key={i}>
 <div style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: '800', color: 'white' }}>
 {stat.value}
 </div>
 <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>
 {stat.label}
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Companies Section */}
 <section style={{ padding: '80px 20px', background: '#f8f9ff' }}>
 <div className="container">
 <h2
 style={{
 textAlign: 'center',
 marginBottom: '12px',
 fontSize: 'clamp(24px, 4vw, 36px)',
 fontWeight: '700',
 color: '#1a1a2e',
 }}
 >
 Trusted by Top Companies
 </h2>
 <p style={{ textAlign: 'center', color: '#666', marginBottom: '50px', fontSize: '16px' }}>
 Join thousands of companies hiring through JobPortal
 </p>
 <div
 style={{
 display: 'grid',
 gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
 gap: '16px',
 }}
 >
 {displayCompanies.map((company) => (
 <div
 key={company.name}
 style={{
 background: 'white',
 padding: '24px 16px',
 borderRadius: '12px',
 textAlign: 'center',
 boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
 transition: 'all 0.3s ease',
 cursor: 'pointer',
 border: '1px solid #e8eaf0',
 }}
 onMouseEnter={(e) => {
 e.currentTarget.style.transform = 'translateY(-4px)';
 e.currentTarget.style.boxShadow = '0 8px 24px rgba(102,126,234,0.15)';
 e.currentTarget.style.borderColor = '#667eea';
 }}
 onMouseLeave={(e) => {
 e.currentTarget.style.transform = 'translateY(0)';
 e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)';
 e.currentTarget.style.borderColor = '#e8eaf0';
 }}
 >
 <CompanyLogo
  name={company.name}
  domain={company.website ? domainFromUrl(company.website) : DOMAIN_BY_NAME[company.name.toLowerCase()]}
 />
 <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>{company.name}</div>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* Features Section */}
 <section style={{ padding: '80px 20px', background: 'white' }}>
 <div className="container">
 <h2
 style={{
 textAlign: 'center',
 marginBottom: '12px',
 fontSize: 'clamp(24px, 4vw, 36px)',
 fontWeight: '700',
 color: '#1a1a2e',
 }}
 >
 Why Choose JobPortal?
 </h2>
 <p style={{ textAlign: 'center', color: '#666', marginBottom: '60px', fontSize: '16px' }}>
 Everything you need to land your dream job or find the perfect candidate
 </p>
 <div
 style={{
 display: 'grid',
 gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
 gap: '30px',
 }}
 >
 {features.map((feature, i) => (
 <div
 key={i}
 style={{
 padding: '30px',
 borderRadius: '16px',
 border: '1px solid #e8eaf0',
 transition: 'all 0.3s ease',
 cursor: 'default',
 }}
 onMouseEnter={(e) => {
 e.currentTarget.style.boxShadow = '0 10px 30px rgba(102,126,234,0.15)';
 e.currentTarget.style.borderColor = '#667eea';
 e.currentTarget.style.transform = 'translateY(-4px)';
 }}
 onMouseLeave={(e) => {
 e.currentTarget.style.boxShadow = 'none';
 e.currentTarget.style.borderColor = '#e8eaf0';
 e.currentTarget.style.transform = 'translateY(0)';
 }}
 >
 <div
 style={{
 width: '56px',
 height: '56px',
 borderRadius: '14px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 display: 'flex',
 alignItems: 'center',
 justifyContent: 'center',
 fontSize: '26px',
 marginBottom: '20px',
 }}
 >
 {feature.icon}
 </div>
 <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px', color: '#1a1a2e' }}>
 {feature.title}
 </h3>
 <p style={{ color: '#666', lineHeight: '1.6', fontSize: '14px' }}>{feature.desc}</p>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* CTA Section */}
 <section
 style={{
 padding: '80px 20px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 textAlign: 'center',
 }}
 >
 <div className="container">
 <h2
 style={{
 fontSize: 'clamp(24px, 4vw, 40px)',
 fontWeight: '800',
 color: 'white',
 marginBottom: '16px',
 }}
 >
 Ready to Start Your Journey?
 </h2>
 <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '18px', marginBottom: '40px' }}>
 Join over 50,000 professionals who found their dream jobs through JobPortal
 </p>
 <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
 <button
 onClick={() => navigate('/register')}
 style={{
 background: 'white',
 color: '#667eea',
 border: 'none',
 padding: '16px 40px',
 borderRadius: '10px',
 cursor: 'pointer',
 fontWeight: '700',
 fontSize: '16px',
 transition: 'all 0.3s ease',
 }}
 >
 Register as Job Seeker
 </button>
 </div>
 </div>
 </section>
 </main>
 <Footer />
 </>
 );
};

export default HomePage;
