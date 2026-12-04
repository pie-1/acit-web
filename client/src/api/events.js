import api from './client';

export const getEvents = async (params = {}) => {
  const { data } = await api.get('/events', { params });
  return data;
};

export const createEvent = async (payload) => {
  console.log('[api/events] createEvent payload:', payload);
  const { data } = await api.post('/events', payload);
  return data;
};

export const updateEvent = async (id, payload) => {
  if (!id || id === 'undefined') throw new Error('Invalid event ID');
  const { data } = await api.put(`/events/${id}`, payload);
  return data;
};

export const deleteEvent = async (id) => {
  if (!id || id === 'undefined') throw new Error('Invalid event ID');
  const { data } = await api.delete(`/events/${id}`);
  return data;
};