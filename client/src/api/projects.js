import api from './client';
export const getProjects = async (params = {}) => (await api.get('/projects', { params })).data;
export const createProject = async (data) => (await api.post('/projects', data)).data;
export const updateProject = async (id, data) => (await api.put(`/projects/${id}`, data)).data;
export const deleteProject = async (id) => (await api.delete(`/projects/${id}`)).data;