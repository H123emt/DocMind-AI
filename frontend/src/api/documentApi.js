import api from './api';

export const uploadDocumentFile = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return data;
};

export const getDocumentsList = async () => {
  const { data } = await api.get('/documents');
  return data;
};

export const getDocumentDetails = async (id) => {
  const { data } = await api.get(`/documents/${id}`);
  return data;
};

export const reprocessDocumentById = async (id) => {
  const { data } = await api.post(`/documents/${id}/reprocess`);
  return data;
};

export const deleteDocumentById = async (id) => {
  const { data } = await api.delete(`/documents/${id}`);
  return data;
};
