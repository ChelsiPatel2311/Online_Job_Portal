import { useState, useCallback } from 'react';
import * as api from '../api/resumeApi';

export const useResume = () => {
  const [resumes,       setResumes]       = useState([]);
  const [currentResume, setCurrentResume] = useState(null);
  const [loading,       setLoading]       = useState(false);
  const [saving,        setSaving]        = useState(false);
  const [error,         setError]         = useState(null);

  const fetchAllResumes = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const res = await api.getAllResumes();
      setResumes(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load resumes');
    } finally { setLoading(false); }
  }, []);

  const fetchResume = useCallback(async (id) => {
    try {
      setLoading(true); setError(null);
      const res = await api.getResumeById(id);
      setCurrentResume(res.data.data);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load resume');
      return null;
    } finally { setLoading(false); }
  }, []);

  const saveResume = useCallback(async (data) => {
    try {
      setSaving(true); setError(null);
      const res = await api.createResume(data);
      const newResume = res.data.data;
      setResumes(prev => [newResume, ...prev]);
      return newResume._id;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save resume');
      return null;
    } finally { setSaving(false); }
  }, []);

  const updateResumeById = useCallback(async (id, data) => {
    try {
      setSaving(true); setError(null);
      const res = await api.updateResume(id, data);
      const updated = res.data.data;
      setResumes(prev => prev.map(r => r._id === id ? updated : r));
      setCurrentResume(updated);
      return updated;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update resume');
      return null;
    } finally { setSaving(false); }
  }, []);

  const removeResume = useCallback(async (id) => {
    try {
      setLoading(true); setError(null);
      await api.deleteResume(id);
      setResumes(prev => prev.filter(r => r._id !== id));
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete resume');
      return false;
    } finally { setLoading(false); }
  }, []);

  const clearCurrentResume = useCallback(() => setCurrentResume(null), []);

  return { resumes, currentResume, loading, saving, error, fetchAllResumes, fetchResume, saveResume, updateResumeById, removeResume, clearCurrentResume };
};