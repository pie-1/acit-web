import api from './client';

export const getKeys = async () => (await api.get('/admin/keys')).data;
export const generateKey = async (role) => (await api.post('/admin/keys', { role })).data;
export const revokeKey = async (id) => (await api.delete(`/admin/keys/${id}`)).data;