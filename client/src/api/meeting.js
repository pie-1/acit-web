// src/api/meeting.js
import api from './client';

export const getMeetings = async () => {
  const { data } = await api.get('/meeting');
  return data;
};

export const createMeeting = async (meetingData) => {
  const { data } = await api.post('/meeting', meetingData);
  return data;
};

export const updateMeeting = async (id, meetingData) => {
  const { data } = await api.put(`/meeting/${id}`, meetingData);
  return data;
};

export const deleteMeeting = async (id) => {
  const { data } = await api.delete(`/meeting/${id}`);
  return data;
};

// Image upload helper (kept here since it's the only uploader)
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
};