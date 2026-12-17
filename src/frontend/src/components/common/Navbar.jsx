import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Navbar = () => {
 const navigate = useNavigate();
 const { isAuthenticated, userRole, logout, user } = useAuth();

 const handleLogout = () => {
 logout();
 navigate('/');
 };

 return (
 <nav className="navbar">
 <div className="navbar-left">
 <div className="navbar-logo">JobPortal</div>
 <ul className="navbar-links">
 <li><Link to="/">Home</Link></li>
 <li><Link to="/about">About Us</Link></li>
 <li><Link to="/contact">Contact Us</Link></li>
 </ul>
 </div>

 <div className="navbar-right">
 {isAuthenticated ? (
 <>
 <span style={{ marginRight: '15px', fontSize: '14px' }}>
 Welcome, {user?.fullName}
 </span>
 {userRole === 'jobseeker' || userRole === 'student' ? (
 <Link to="/jobseeker-dashboard" className="navbar-btn">Dashboard</Link>
 ) : userRole === 'recruiter' ? (
 <Link to="/recruiter-dashboard" className="navbar-btn">Dashboard</Link>
 ) : userRole === 'coordinator' ? (
 <Link to="/coordinator-dashboard" className="navbar-btn">Dashboard</Link>
 ) : userRole === 'admin' ? (
 <Link to="/admin-dashboard" className="navbar-btn">Dashboard</Link>
 ) : null}
 <button className="navbar-btn" onClick={handleLogout}>Logout</button>
 </>
 ) : (
 <>
 <Link to="/login" className="navbar-btn">Login</Link>
 <Link to="/register" className="navbar-btn">Register</Link>
 </>
 )}
 </div>
 </nav>
 );
};

export default Navbar;
