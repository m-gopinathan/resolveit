import api from './api';

export const issueService = {
  async listIssues(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    const { data } = await api.get('/issues', { params: cleanParams });
    return data.data;
  },

  async getIssue(id) {
    const { data } = await api.get(`/issues/${id}`);
    return data.data.issue;
  },

  async createIssue(payload) {
    const { data } = await api.post('/issues', payload);
    return data.data.issue;
  },

  async updateIssue(id, payload) {
    const { data } = await api.patch(`/issues/${id}`, payload);
    return data.data.issue;
  },

  async deleteIssue(id) {
    const { data } = await api.delete(`/issues/${id}`);
    return data;
  },
};
