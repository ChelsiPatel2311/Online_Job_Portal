import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const Announcements = () => {
 const [announcements, setAnnouncements] = useState([]);
 const [loading, setLoading] = useState(true);
 const [showForm, setShowForm] = useState(false);
const [formData, setFormData] = useState({
  title: '',
  description: '',
  recipients: ['all'],
});

 useEffect(() => {
 fetchAnnouncements();
 }, []);

 const fetchAnnouncements = async () => {
 try {
 setLoading(true);
 const response = await axiosInstance.get('/announcements');
 const data = response.data.data;
 // Handle both array and paginated object
 setAnnouncements(Array.isArray(data) ? data : data?.announcements || []);
 } catch (err) {
 console.error('Failed to fetch announcements:', err);
 } finally {
 setLoading(false);
 }
 };

 const handleSubmit = async (e) => {
 e.preventDefault();
 try {
 await axiosInstance.post('/announcements', formData);
 setFormData({
  title: '',
  description: '',
  recipients: ['all'],
});
 setShowForm(false);
 fetchAnnouncements();
 } catch (err) {
 console.error('Failed to create announcement:', err);
 }
 };

 const deleteAnnouncement = async (announcementId) => {
 if (window.confirm('Are you sure?')) {
 try {
 await axiosInstance.delete(`/announcements/${announcementId}`);
 fetchAnnouncements();
 } catch (err) {
 console.error('Failed to delete announcement:', err);
 }
 }
 };

 if (loading) return <div>Loading announcements...</div>;

 return (
 <div>
 <button
 onClick={() => setShowForm(!showForm)}
 style={{
 marginBottom: '20px',
 padding: '10px 20px',
 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
 color: 'white',
 border: 'none',
 borderRadius: '6px',
 cursor: 'pointer',
 fontWeight: '600',
 }}
 >
 {showForm ? 'Cancel' : 'Create Announcement'}
 </button>

 {showForm && (
 <form onSubmit={handleSubmit} style={{
 background: '#f8f9ff',
 padding: '20px',
 borderRadius: '8px',
 marginBottom: '30px',
 }}>
 <div className="form-group">
 <label>Title *</label>
 <input
 type="text"
 value={formData.title}
 onChange={(e) => setFormData({ ...formData, title: e.target.value })}
 placeholder="Announcement title"
 required
 />
 </div>
<div className="form-group">
  <label>Send Announcement To *</label>

  <select
    value={formData.recipients[0]}
    onChange={(e) => setFormData({ ...formData, recipients: [e.target.value] })}
    style={{
      width: '100%',
      padding: '10px',
      border: '1px solid #ddd',
      borderRadius: '6px',
    }}
    required
  >
    <option value="all">All</option>
    <option value="student">Student</option>
    <option value="jobseeker">Job Seeker</option>
    <option value="recruiter">Recruiter</option>
    <option value="coordinator">Campus Coordinator</option>
  </select>
</div>

 <div className="form-group">
 <label>Description *</label>
 <textarea
 value={formData.description}
 onChange={(e) => setFormData({ ...formData, description: e.target.value })}
 placeholder="Announcement details"
 rows="5"
 required
 />
 </div>

 <button type="submit" className="form-submit">Create</button>
 </form>
 )}

 <div style={{
 display: 'grid',
 gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
 gap: '20px',
 }}>
 {announcements.length === 0 ? (
 <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#999' }}>
 No announcements yet
 </div>
 ) : (
 announcements.map((announcement) => (
 <div key={announcement._id} style={{
 background: 'white',
 padding: '20px',
 borderRadius: '8px',
 boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
 }}>
 <h3 style={{ marginBottom: '10px' }}>{announcement.title}</h3>
 <p style={{ color: '#666', marginBottom: '15px' }}>{announcement.description}</p>
 <button
 onClick={() => deleteAnnouncement(announcement._id)}
 style={{
 background: '#ff6b6b',
 color: 'white',
 border: 'none',
 padding: '8px 15px',
 borderRadius: '4px',
 cursor: 'pointer',
 fontSize: '12px',
 }}
 >
 Delete
 </button>
 </div>
 ))
 )}
 </div>
 </div>
 );
};

export default Announcements;
