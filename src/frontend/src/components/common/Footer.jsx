import React from 'react';

const Footer = ({ className = '', style }) => {
 return (
 <footer className={`footer${className ? ` ${className}` : ''}`} style={style}>
 <div className="footer-content">
 <div className="footer-section">
 <h3>About JobPortal</h3>
 <p>Connecting students, job seekers, and recruiters for better opportunities.</p>
 </div>
 <div className="footer-section">
 <h3>Quick Links</h3>
 <ul>
 <li><a href="#home">Home</a></li>
 <li><a href="#jobs">Jobs</a></li>
 <li><a href="#about">About</a></li>
 <li><a href="#contact">Contact</a></li>
 </ul>
 </div>
 <div className="footer-section">
 <h3>Contact</h3>
 <ul>
 <li>Email: info@jobportal.com</li>
 <li>Phone: +91 9999 9999 99</li>
 <li>Address: Uka Tarsadia, Bardoli, India</li>
 </ul>
 </div>
 </div>
 <div className="footer-bottom">
 <p>&copy; 2026 JobPortal. All rights reserved.</p>
 </div>
 </footer>
 );
};

export default Footer;
