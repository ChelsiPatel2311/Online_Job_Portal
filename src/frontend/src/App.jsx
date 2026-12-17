import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Styles
import './App.css';
import './styles/global.css';
import './styles/navbar.css';
import './styles/footer.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/profile.css';
import './styles/jobcard.css';
import './styles/forms.css';
import './styles/modal.css';
import './styles/sidebar.css';
import './styles/admin.css';
import './styles/recruiter.css';
import './styles/coordinator.css';
import './styles/aichat.css';

import AppRoutes from './routes';
import AIChatWidget from './components/aiChat/AIChatWidget';

function App() {
  return (
    <>
      <AppRoutes />
      {/* AI Career Assistant — floating chat on every page */}
      <AIChatWidget />
      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </>
  );
}

export default App;
