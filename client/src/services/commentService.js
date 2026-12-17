import api from './api';

export const commentService = {
  async listComments(issueId) {
    const { data } = await api.get(`/issues/${issueId}/comments`);
    return data.data.comments;
  },

  async createComment(issueId, content) {
    const { data } = await api.post(`/issues/${issueId}/comments`, { content });
    return data.data.comment;
  },

  async deleteComment(issueId, commentId) {
    const { data } = await api.delete(`/issues/${issueId}/comments/${commentId}`);
    return data;
  },
};
