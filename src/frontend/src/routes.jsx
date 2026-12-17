import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage             from './pages/HomePage';
import AboutPage            from './pages/AboutPage';
import ContactPage          from './pages/ContactPage';
import RegisterPage         from './pages/RegisterPage';
import LoginPage            from './pages/LoginPage';
import StaffLoginPage       from './pages/StaffLoginPage';
import StaffRegisterPage    from './pages/StaffRegisterPage';
import WelcomePage          from './pages/WelcomePage';
import CreateProfilePage    from './pages/CreateProfilePage';
import JobSearchPage        from './pages/JobSearchPage';
import LearningMaterialPage from './pages/LearningMaterialPage';
import JobseekerDashboard   from './pages/JobseekerDashboard';
import RecruiterDashboard   from './pages/RecruiterDashboard';
import AdminDashboard       from './pages/AdminDashboard';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import ForgotPassword       from './components/auth/ForgotPassword';
import QuizPlayerPage       from './pages/QuizPlayerPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* ── Public ── */}
      <Route path="/"                    element={<HomePage />} />
      <Route path="/about"               element={<AboutPage />} />
      <Route path="/contact"             element={<ContactPage />} />
      <Route path="/register"            element={<RegisterPage />} />
      <Route path="/login"               element={<LoginPage />} />
      <Route path="/staff-login"         element={<StaffLoginPage />} />
      <Route path="/forgot-password"     element={<ForgotPassword />} />
      <Route path="/jobs"                element={<JobSearchPage />} />

      {/* Learning Materials — both URL formats work */}
      <Route path="/learning-materials"   element={<LearningMaterialPage />} />
      <Route path="/LearningMaterialPage" element={<LearningMaterialPage />} />

      {/* Quiz player — protected, any logged-in role */}
      <Route path="/quiz/:quizId"
        element={<ProtectedRoute element={<QuizPlayerPage />} />} />

      {/* Staff Login — both URL formats work */}
      <Route path="/staff-login"          element={<StaffLoginPage />} />
      <Route path="/StaffLoginPage"       element={<StaffLoginPage />} />
      <Route path="/staff-register"       element={<StaffRegisterPage />} />
      <Route path="/StaffRegisterPage"    element={<StaffRegisterPage />} />

      {/* ── Protected — Job Seeker / Student ── */}
      <Route path="/welcome"
        element={<ProtectedRoute element={<WelcomePage />} />} />
      <Route path="/create-profile"
        element={<ProtectedRoute element={<CreateProfilePage />} />} />
      <Route path="/jobseeker-dashboard"
        element={<ProtectedRoute element={<JobseekerDashboard />} allowedRoles={['jobseeker', 'student']} />} />

      {/* ── Protected — Staff ── */}
      <Route path="/recruiter-dashboard"
        element={<ProtectedRoute element={<RecruiterDashboard />} allowedRoles={['recruiter']} />} />
      <Route path="/admin-dashboard"
        element={<ProtectedRoute element={<AdminDashboard />} allowedRoles={['admin']} />} />
      <Route path="/coordinator-dashboard"
        element={<ProtectedRoute element={<CoordinatorDashboard />} allowedRoles={['coordinator']} />} />

      {/* ── 404 fallback ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
