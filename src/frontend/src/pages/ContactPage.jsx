import React, { useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import axiosInstance from '../utils/axiosInstance';
import { useForm } from '../hooks/useForm';
import { validateRequired, validateEmail } from '../utils/validators';

const validationSchema = {
 fullName: [validateRequired],
 email: [validateRequired, validateEmail],
 subject: [validateRequired],
 message: [(value) => ({ isValid: value && value.length >= 10, message: 'Message must be at least 10 characters' })],
};

const ContactPage = () => {
 const [loading, setLoading] = useState(false);
 const [success, setSuccess] = useState('');
 const [error, setError] = useState('');

 const { values, errors, touched, handleChange, handleBlur, handleSubmit, resetForm } = useForm(
 {
 fullName: '',
 email: '',
 subject: '',
 message: '',
 },
 validationSchema,
 async (formValues) => {
 try {
 setLoading(true);
 setError('');

 await axiosInstance.post('/contact', formValues);

 setSuccess('Message sent successfully. We will contact you soon!');
 resetForm();
 } catch (err) {
 setError(err.response?.data?.message || 'Failed to send message');
 } finally {
 setLoading(false);
 }
 }
 );

 return (
 <>
 <Navbar />
 <main>
 <section style={{ padding: '60px 20px' }}>
 <div className="container" style={{ maxWidth: '600px' }}>
 <h1 style={{ textAlign: 'center', fontSize: '36px', marginBottom: '40px', fontWeight: 'bold' }}>
 Contact Us
 </h1>

 {success && <div className="success-message">{success}</div>}
 {error && <div className="success-message" style={{ background: '#ffebee', borderColor: '#ff4444', color: '#ff4444' }}>{error}</div>}

 <form onSubmit={handleSubmit} style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 5px 15px rgba(0,0,0,0.08)' }}>
 <div className="form-group">
 <label>Full Name *</label>
 <input
 type="text"
 name="fullName"
 value={values.fullName}
 onChange={handleChange}
 onBlur={handleBlur}
 />
 {touched.fullName && errors.fullName && <div className="error-text">{errors.fullName}</div>}
 </div>

 <div className="form-group">
 <label>Email *</label>
 <input
 type="email"
 name="email"
 value={values.email}
 onChange={handleChange}
 onBlur={handleBlur}
 />
 {touched.email && errors.email && <div className="error-text">{errors.email}</div>}
 </div>

 <div className="form-group">
 <label>Subject *</label>
 <input
 type="text"
 name="subject"
 value={values.subject}
 onChange={handleChange}
 onBlur={handleBlur}
 />
 {touched.subject && errors.subject && <div className="error-text">{errors.subject}</div>}
 </div>

 <div className="form-group">
 <label>Message *</label>
 <textarea
 name="message"
 value={values.message}
 onChange={handleChange}
 onBlur={handleBlur}
 rows="5"
 style={{ minHeight: '120px' }}
 />
 {touched.message && errors.message && <div className="error-text">{errors.message}</div>}
 </div>

 <button
 type="submit"
 disabled={loading}
 style={{
 width: '100%',
 padding: '12px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 borderRadius: '8px',
 fontWeight: '600',
 cursor: loading ? 'not-allowed' : 'pointer',
 opacity: loading ? 0.6 : 1,
 }}
 >
 {loading ? 'Sending...' : 'Send Message'}
 </button>
 </form>
 </div>
 </section>
 </main>
 <Footer />
 </>
 );
};

export default ContactPage;
