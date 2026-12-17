import api from './api';

export const projectService = {
  async listProjects(search = '') {
    const params = search.trim() ? { search: search.trim() } : {};
    const { data } = await api.get('/projects', { params });
    return data.data.projects;
  },

  async getProject(id) {
    const { data } = await api.get(`/projects/${id}`);
    return data.data.project;
  },

  async createProject(payload) {
    const { data } = await api.post('/projects', payload);
    return data.data.project;
  },

  async updateProject(id, payload) {
    const { data } = await api.patch(`/projects/${id}`, payload);
    return data.data.project;
  },

  async deleteProject(id) {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  },

  async addMember(projectId, payload) {
    const { data } = await api.post(`/projects/${projectId}/members`, payload);
    return data.data.project;
  },

  async removeMember(projectId, userId) {
    const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
    return data.data.project;
  },
};
