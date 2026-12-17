import api from './api';

export const userService = {
  async listUsers(search = '') {
    const params = search.trim() ? { search: search.trim() } : {};
    const { data } = await api.get('/users', { params });
    return data.data.users;
  },
};
