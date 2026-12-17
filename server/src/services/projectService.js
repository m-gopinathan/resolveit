import Project from '../models/Project.js';
import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { USER_ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';

const USER_PUBLIC_FIELDS = 'name email role avatar';

const getIdString = (entity) => {
  if (!entity) return '';
  return (entity._id || entity).toString();
};

const formatMember = (member) => {
  if (!member || typeof member === 'string') return member;
  return {
    id: getIdString(member),
    name: member.name,
    email: member.email,
    role: member.role,
    avatar: member.avatar || '',
  };
};

const formatProject = (project) => ({
  id: getIdString(project),
  name: project.name,
  description: project.description || '',
  owner: formatMember(project.owner),
  members: Array.isArray(project.members) ? project.members.map(formatMember) : [],
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

export const hasProjectAccess = (project, user) => {
  if (!user) return false;
  if (user.role === USER_ROLES.ADMIN) return true;
  const userId = getIdString(user);
  if (getIdString(project.owner) === userId) return true;
  return (project.members || []).some((m) => getIdString(m) === userId);
};

export const canManageProject = (project, user) => {
  if (!user) return false;
  if (user.role === USER_ROLES.ADMIN) return true;
  return getIdString(project.owner) === getIdString(user);
};

const findProjectPopulatedOrFail = async (projectId) => {
  assertValidObjectId(projectId, 'project ID');
  const project = await Project.findById(projectId)
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS);

  if (!project) {
    throw new AppError('Project not found.', 404);
  }
  return project;
};

/**
 * Creates a new project owned by the current user.
 */
export const createProject = async ({ name, description = '' }, currentUser) => {
  const created = await Project.create({
    name,
    description,
    owner: currentUser._id,
    members: [currentUser._id],
  });

  const populated = await findProjectPopulatedOrFail(created._id.toString());
  return formatProject(populated);
};

/**
 * Lists projects accessible to the current user.
 */
export const listProjects = async (currentUser, { search = '' } = {}) => {
  const filter = {};

  if (currentUser.role !== USER_ROLES.ADMIN) {
    filter.$or = [{ owner: currentUser._id }, { members: currentUser._id }];
  }

  const trimmed = search.trim();
  if (trimmed) {
    const regex = new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$and = [{ $or: [{ name: regex }, { description: regex }] }];
  }

  const projects = await Project.find(filter)
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS)
    .sort({ updatedAt: -1 });

  return projects.map(formatProject);
};

/**
 * Retrieves a single project by ID if the user has access.
 */
export const getProjectById = async (projectId, currentUser) => {
  const project = await findProjectPopulatedOrFail(projectId);

  if (!hasProjectAccess(project, currentUser)) {
    throw new AppError('You do not have access to this project.', 403);
  }

  return formatProject(project);
};

/**
 * Updates project details (owner or admin only).
 */
export const updateProject = async (projectId, updates, currentUser) => {
  const project = await findProjectPopulatedOrFail(projectId);

  if (!canManageProject(project, currentUser)) {
    throw new AppError('Only the project owner or an admin can update this project.', 403);
  }

  if (updates.name !== undefined) project.name = updates.name;
  if (updates.description !== undefined) project.description = updates.description;

  await project.save();
  const updated = await findProjectPopulatedOrFail(projectId);
  return formatProject(updated);
};

/**
 * Deletes a project (owner or admin only).
 */
export const deleteProject = async (projectId, currentUser) => {
  const project = await findProjectPopulatedOrFail(projectId);

  if (!canManageProject(project, currentUser)) {
    throw new AppError('Only the project owner or an admin can delete this project.', 403);
  }

  await Issue.deleteMany({ project: project._id });
  await Project.deleteOne({ _id: project._id });
};

/**
 * Adds a member to a project by userId or email (owner or admin only).
 */
export const addProjectMember = async (projectId, { userId, email }, currentUser) => {
  const project = await findProjectPopulatedOrFail(projectId);

  if (!canManageProject(project, currentUser)) {
    throw new AppError('Only the project owner or an admin can manage members.', 403);
  }

  let targetUser = null;
  if (userId) {
    assertValidObjectId(userId, 'user ID');
    targetUser = await User.findById(userId);
  } else if (email) {
    targetUser = await User.findOne({ email: email.toLowerCase() });
  }

  if (!targetUser) {
    throw new AppError('User not found.', 404);
  }

  const targetId = getIdString(targetUser);
  const alreadyMember = project.members.some((m) => getIdString(m) === targetId);
  if (alreadyMember) {
    throw new AppError('User is already a member of this project.', 409);
  }

  project.members.push(targetUser._id);
  await project.save();

  const updated = await findProjectPopulatedOrFail(projectId);
  return formatProject(updated);
};

/**
 * Removes a member from a project (owner or admin only).
 */
export const removeProjectMember = async (projectId, memberId, currentUser) => {
  assertValidObjectId(memberId, 'member user ID');
  const project = await findProjectPopulatedOrFail(projectId);

  if (!canManageProject(project, currentUser)) {
    throw new AppError('Only the project owner or an admin can manage members.', 403);
  }

  if (getIdString(project.owner) === memberId) {
    throw new AppError('The project owner cannot be removed from the project.', 400);
  }

  const exists = project.members.some((m) => getIdString(m) === memberId);
  if (!exists) {
    throw new AppError('User is not a member of this project.', 404);
  }

  project.members = project.members.filter((m) => getIdString(m) !== memberId);
  await project.save();

  const updated = await findProjectPopulatedOrFail(projectId);
  return formatProject(updated);
};
