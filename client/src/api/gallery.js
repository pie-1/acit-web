import api from './client';

export const getGalleryItems = async (params = {}) => (await api.get('/gallery', { params })).data;
export const createGalleryItem = async (data) => (await api.post('/gallery', data)).data;
export const updateGalleryItem = async (id, data) => (await api.put(`/gallery/${id}`, data)).data;
export const deleteGalleryItem = async (id) => (await api.delete(`/gallery/${id}`)).data;