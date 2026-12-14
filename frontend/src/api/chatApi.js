import api from './api';

export const getDashboardSummary = async () => {
  const { data } = await api.get('/chat/dashboard');
  return data;
};

export const createNewConversation = async (payload = {}) => {
  const { data } = await api.post('/chat/conversations', payload);
  return data;
};

export const getConversationsList = async () => {
  const { data } = await api.get('/chat/conversations');
  return data;
};

export const getConversationDetails = async (id) => {
  const { data } = await api.get(`/chat/conversations/${id}`);
  return data;
};

export const renameConversationById = async (id, title) => {
  const { data } = await api.patch(`/chat/conversations/${id}`, { title });
  return data;
};

export const deleteConversationById = async (id) => {
  const { data } = await api.delete(`/chat/conversations/${id}`);
  return data;
};

export const postChatMessage = async (conversationId, payload) => {
  const { data } = await api.post(`/chat/conversations/${conversationId}/messages`, payload);
  return data;
};
