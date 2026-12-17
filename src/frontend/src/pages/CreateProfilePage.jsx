import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import PersonalDetails from '../components/profile/PersonalDetails';
import EducationDetails from '../components/profile/EducationDetails';
import SkillsInfo from '../components/profile/SkillsInfo';
import ExperienceDetails from '../components/profile/ExperienceDetails';
import ResumeUpload from '../components/profile/ResumeUpload';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../hooks/useAuth';

const steps = [
 { id: 1, title: 'Personal' },
 { id: 2, title: 'Education' },
 { id: 3, title: 'Skills' },
 { id: 4, title: 'Experience' },
 { id: 5, title: 'Links' },
];

const CreateProfilePage = () => {
 const navigate = useNavigate();
 const { userRole } = useAuth();
 const [currentStep, setCurrentStep] = useState(1);
 const [profileData, setProfileData] = useState({});
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [success, setSuccess] = useState('');

 const handleStepData = (stepData) => {
 const updated = { ...profileData, ...stepData };
 setProfileData(updated);
 if (currentStep < steps.length) {
 setCurrentStep(currentStep + 1);
 }
 };

 const handleFinalSubmit = async (resumeData) => {
 const finalData = { ...profileData, ...resumeData };
 try {
 setLoading(true);
 setError('');

 const endpoint = userRole === 'student' ? '/profile/student' : '/profile/jobseeker';

 // Build plain JSON payload
 const payload = {
 contactNumber: finalData.contactNumber || finalData.phone || '',
 gender: finalData.gender || '',
 city: finalData.city || '',
 state: finalData.state || '',
 country: finalData.country || 'India',
 qualifications: finalData.qualifications || [],
 technicalSkills: finalData.technicalSkills || [],
 softSkills: finalData.softSkills || [],
 certifications: finalData.certifications || [],
 toolsKnown: finalData.toolsKnown || [],
 experience: finalData.experience || [],
 linkedinUrl: finalData.linkedinUrl || '',
 githubUrl: finalData.githubUrl || '',
 portfolioUrl: finalData.portfolioUrl || '',
 languagesKnown: finalData.languagesKnown || [],
 achievements: finalData.achievements || '',
 workStatus: finalData.workStatus || 'Fresher',
 };

 if (userRole === 'student') {
 payload.collegeName = finalData.collegeName || '';
 payload.studentID = finalData.studentID || '';
 payload.enrollmentNo = finalData.enrollmentNo || '';
 payload.course = finalData.course || '';
 payload.branch = finalData.branch || '';
 payload.yearOfStudy = parseInt(finalData.yearOfStudy) || 1;
 payload.cgpa = parseFloat(finalData.cgpa) || 0;
 }

 await axiosInstance.post(endpoint, payload);

 setSuccess('Profile created successfully! Redirecting to dashboard...');
 setTimeout(() => {
 navigate('/jobseeker-dashboard');
 }, 2000);
 } catch (err) {
 setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
 } finally {
 setLoading(false);
 }
 };

 const renderStep = () => {
 switch (currentStep) {
 case 1:
 return <PersonalDetails onNext={handleStepData} initialValues={profileData} />;
 case 2:
 return <EducationDetails onNext={handleStepData} initialValues={profileData} />;
 case 3:
 return <SkillsInfo onNext={handleStepData} initialValues={profileData} />;
 case 4:
 return <ExperienceDetails onNext={handleStepData} initialValues={profileData} />;
 case 5:
 return (
 <ResumeUpload
 onNext={handleFinalSubmit}
 initialValues={profileData}
 loading={loading}
 />
 );
 default:
 return null;
 }
 };

 return (
 <>
 <Navbar />
 <main
 style={{
 padding: '40px 20px',
 minHeight: 'calc(100vh - 60px)',
 background: '#f8f9ff',
 }}
 >
 <div style={{ maxWidth: '800px', margin: '0 auto' }}>
 <div style={{ textAlign: 'center', marginBottom: '40px' }}>
 <h1
 style={{
 fontSize: '32px',
 fontWeight: '800',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 WebkitBackgroundClip: 'text',
 WebkitTextFillColor: 'transparent',
 marginBottom: '8px',
 }}
 >
 Create Your Profile
 </h1>
 <p style={{ color: '#666', fontSize: '16px' }}>
 Complete your profile to start applying for jobs
 </p>
 </div>

 {/* Progress Steps */}
 <div
 style={{
 display: 'flex',
 justifyContent: 'space-between',
 marginBottom: '40px',
 position: 'relative',
 }}
 >
 <div
 style={{
 position: 'absolute',
 top: '24px',
 left: '10%',
 right: '10%',
 height: '3px',
 background: '#e1e4e8',
 zIndex: 0,
 }}
 />
 <div
 style={{
 position: 'absolute',
 top: '24px',
 left: '10%',
 width: `${((currentStep - 1) / (steps.length - 1)) * 80}%`,
 height: '3px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 zIndex: 1,
 transition: 'width 0.4s ease',
 }}
 />
 {steps.map((step) => (
 <div
 key={step.id}
 style={{ textAlign: 'center', position: 'relative', zIndex: 2, flex: 1 }}
 >
 <div
 style={{
 width: '48px',
 height: '48px',
 borderRadius: '50%',
 display: 'flex',
 alignItems: 'center',
 justifyContent: 'center',
 margin: '0 auto 10px',
 fontSize: step.id < currentStep ? '20px' : '22px',
 fontWeight: 'bold',
 transition: 'all 0.3s ease',
 background:
 step.id < currentStep
 ? '#28a745'
 : step.id === currentStep
 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
 : 'white',
 border:
 step.id < currentStep
 ? '3px solid #28a745'
 : step.id === currentStep
 ? '3px solid #667eea'
 : '3px solid #e1e4e8',
 color:
 step.id <= currentStep ? 'white' : '#999',
 boxShadow:
 step.id === currentStep
 ? '0 4px 15px rgba(102,126,234,0.4)'
 : 'none',
 }}
 >
 {step.id < currentStep ? '' : step.icon}
 </div>
 <div
 style={{
 fontSize: '12px',
 fontWeight: step.id === currentStep ? '700' : '500',
 color: step.id <= currentStep ? '#667eea' : '#999',
 }}
 >
 {step.title}
 </div>
 </div>
 ))}
 </div>

 {/* Messages */}
 {error && (
 <div
 style={{
 background: '#ffebee',
 border: '1px solid #ff4444',
 color: '#c62828',
 padding: '12px 16px',
 borderRadius: '8px',
 marginBottom: '20px',
 fontSize: '14px',
 }}
 >
 {error}
 </div>
 )}
 {success && (
 <div
 style={{
 background: '#e8f5e9',
 border: '1px solid #28a745',
 color: '#1b5e20',
 padding: '12px 16px',
 borderRadius: '8px',
 marginBottom: '20px',
 fontSize: '14px',
 }}
 >
 {success}
 </div>
 )}

 {/* Form Content */}
 <div
 style={{
 background: 'white',
 padding: '36px',
 borderRadius: '16px',
 boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
 }}
 >
 <h2
 style={{
 fontSize: '20px',
 fontWeight: '700',
 marginBottom: '24px',
 color: '#1a1a2e',
 borderBottom: '2px solid #f0f0f0',
 paddingBottom: '16px',
 }}
 >
 Step {currentStep}: {steps[currentStep - 1].title} Details
 </h2>
 {renderStep()}
 </div>

 {/* Back button for steps 2-4 */}
 {currentStep > 1 && currentStep < 5 && (
 <div style={{ marginTop: '16px', textAlign: 'left' }}>
 <button
 onClick={() => setCurrentStep(currentStep - 1)}
 style={{
 background: 'none',
 border: '2px solid #e1e4e8',
 color: '#666',
 padding: '10px 24px',
 borderRadius: '8px',
 cursor: 'pointer',
 fontWeight: '600',
 fontSize: '14px',
 }}
 >
 ← Back
 </button>
 </div>
 )}
 </div>
 </main>
 <Footer />
 </>
 );
};

export default CreateProfilePage;
