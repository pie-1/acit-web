import api from './client';

export const getFinance = async () => (await api.get('/finance')).data;
export const createFinance = async (data) => (await api.post('/finance', data)).data;
export const deleteFinance = async (id) => (await api.delete(`/finance/${id}`)).data;