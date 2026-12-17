/**
 * ResumeButton — displays a clickable button to view/download a resume.
 * Handles both relative paths (/uploads/resumes/...) and full URLs.
 */
const ResumeButton = ({ resumeUrl, label = 'View Resume', style = {} }) => {
  if (!resumeUrl) return null;

  // Build full URL
  const base = process.env.REACT_APP_API_BASE_URL
    ? process.env.REACT_APP_API_BASE_URL.replace('/api', '')
    : 'http://localhost:5000';

  const fullUrl = resumeUrl.startsWith('http') ? resumeUrl : `${base}${resumeUrl}`;

  return (
    <a
      href={fullUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'inline-block',
        background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
        color: 'white',
        padding: '7px 16px',
        borderRadius: '6px',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '13px',
        transition: 'opacity 0.2s ease',
        ...style,
      }}
      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.85'}
      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
    >
      {label}
    </a>
  );
};

export default ResumeButton;
