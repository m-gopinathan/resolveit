import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { USER_ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 12;

const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * Registers a new developer account and returns the user and JWT.
 */
export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    passwordHash,
    role: USER_ROLES.DEVELOPER,
  });

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  return {
    user: formatUser(user),
    token,
  };
};

/**
 * Authenticates a user by email and password and returns the user and JWT.
 */
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  return {
    user: formatUser(user),
    token,
  };
};

/**
 * Formats the currently authenticated user document.
 */
export const getAuthenticatedUser = (user) => {
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return formatUser(user);
};
