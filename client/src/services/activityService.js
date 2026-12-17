import api from './api';

export const activityService = {
  async listActivity(params = {}) {
    const { data } = await api.get('/activity', { params });
    return data.data;
  },
};
