import User from '../models/User.js';

const formatDirectoryUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar || '',
});

/**
 * Lists users for project membership and issue assignment selection.
 */
export const listUsers = async ({ search = '' } = {}) => {
  const filter = {};
  const trimmed = search.trim();

  if (trimmed) {
    const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).select('name email role avatar').sort({ name: 1 }).limit(50);
  return users.map(formatDirectoryUser);
};
