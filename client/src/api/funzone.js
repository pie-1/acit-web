import api from './client';

export const getMemes = async () => (await api.get('/memes')).data;
export const createMeme = async (data) => (await api.post('/memes', data)).data;
export const updateMeme = async (id, data) => (await api.put(`/memes/${id}`, data)).data;
export const toggleMemeUpvote = async (id) => (await api.post(`/memes/${id}/upvote`)).data;
export const deleteMeme = async (id) => (await api.delete(`/memes/${id}`)).data;

export const getGames = async (params = {}) => (await api.get('/games', { params })).data;
export const createGame = async (data) => (await api.post('/games', data)).data;
export const updateGame = async (id, data) => (await api.put(`/games/${id}`, data)).data;
export const deleteGame = async (id) => (await api.delete(`/games/${id}`)).data;