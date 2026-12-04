// src/api/team.js
import api from './client';

export const getTeamMembers = async (type = 'current') => {
  const { data } = await api.get('/team', { params: { type } });
  return data;
};

export const createTeamMember = async (data) => (await api.post('/team', data)).data;
export const updateTeamMember = async (id, data) => (await api.put(`/team/${id}`, data)).data;
export const deleteTeamMember = async (id) => (await api.delete(`/team/${id}`)).data;