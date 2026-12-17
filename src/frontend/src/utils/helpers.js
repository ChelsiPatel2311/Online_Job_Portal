const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

const truncateText = (text, maxLength) => {
  if (text.length > maxLength) {
    return text.substring(0, maxLength) + '...';
  }
  return text;
};

const calculateDaysLeft = (deadline) => {
  const today = new Date();
  const deadlineDate = new Date(deadline);
  const diffTime = deadlineDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Build full URL for a resume stored on the backend.
 * resumeUrl stored in DB is like: /uploads/resumes/resume-123.pdf
 * Backend serves it at: http://localhost:5000/uploads/resumes/resume-123.pdf
 */
const getResumeUrl = (resumeUrl) => {
  if (!resumeUrl) return null;
  if (resumeUrl.startsWith('http')) return resumeUrl;
  const base = process.env.REACT_APP_API_BASE_URL
    ? process.env.REACT_APP_API_BASE_URL.replace('/api', '')
    : 'http://localhost:5000';
  return `${base}${resumeUrl}`;
};

export {
  formatDate,
  formatCurrency,
  truncateText,
  calculateDaysLeft,
  getResumeUrl,
};
