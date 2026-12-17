import axiosInstance from '../../../utils/axiosInstance';
export const getAllResumes  = ()      => axiosInstance.get('/resumes');
export const getResumeById = (id)    => axiosInstance.get(`/resumes/${id}`);
export const createResume  = (data)  => axiosInstance.post('/resumes', data);
export const updateResume  = (id, d) => axiosInstance.put(`/resumes/${id}`, d);
export const deleteResume  = (id)    => axiosInstance.delete(`/resumes/${id}`);