import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import { USER_ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';
import { hasProjectAccess } from './projectService.js';

const USER_FIELDS = 'name email role avatar';
const PROJECT_FIELDS = 'name owner members';
const ALLOWED_SORT_FIELDS = new Set(['createdAt', 'updatedAt', 'priority', 'status', 'dueDate', 'title']);

const getIdString = (entity) => {
  if (!entity) return '';
  return (entity._id || entity).toString();
};

const formatUserRef = (user) => {
  if (!user) return null;
  if (typeof user === 'string') return { id: user };
  return {
    id: getIdString(user),
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || '',
  };
};

const formatProjectRef = (project) => {
  if (!project) return null;
  if (typeof project === 'string') return { id: project };
  return {
    id: getIdString(project),
    name: project.name,
    owner: getIdString(project.owner),
  };
};

const formatIssue = (issue) => ({
  id: getIdString(issue),
  title: issue.title,
  description: issue.description || '',
  project: formatProjectRef(issue.project),
  reporter: formatUserRef(issue.reporter),
  assignee: formatUserRef(issue.assignee),
  status: issue.status,
  priority: issue.priority,
  type: issue.type,
  dueDate: issue.dueDate || null,
  createdAt: issue.createdAt,
  updatedAt: issue.updatedAt,
});

const isProjectMember = (project, userId) => {
  if (getIdString(project.owner) === userId) return true;
  return (project.members || []).some((m) => getIdString(m) === userId);
};

const findIssuePopulatedOrFail = async (issueId) => {
  assertValidObjectId(issueId, 'issue ID');
  const issue = await Issue.findById(issueId)
    .populate('project', PROJECT_FIELDS)
    .populate('reporter', USER_FIELDS)
    .populate('assignee', USER_FIELDS);

  if (!issue) {
    throw new AppError('Issue not found.', 404);
  }
  return issue;
};

/**
 * Creates a new issue inside a project the user has access to.
 */
export const createIssue = async (payload, currentUser) => {
  assertValidObjectId(payload.project, 'project ID');
  const project = await Project.findById(payload.project);

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (!hasProjectAccess(project, currentUser)) {
    throw new AppError('You do not have access to create issues in this project.', 403);
  }

  let assigneeId = null;
  if (payload.assignee) {
    assertValidObjectId(payload.assignee, 'assignee ID');
    if (!isProjectMember(project, payload.assignee)) {
      throw new AppError('Assignee must be a member of the project.', 400);
    }
    assigneeId = payload.assignee;
  }

  const created = await Issue.create({
    title: payload.title,
    description: payload.description || '',
    project: project._id,
    reporter: currentUser._id,
    assignee: assigneeId,
    status: payload.status,
    priority: payload.priority,
    type: payload.type,
    dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
  });

  const populated = await findIssuePopulatedOrFail(created._id.toString());
  return formatIssue(populated);
};

/**
 * Lists issues with search, filtering, sorting, and pagination.
 */
export const listIssues = async (currentUser, query = {}) => {
  const filter = {};

  if (query.project) {
    assertValidObjectId(query.project, 'project ID');
    const project = await Project.findById(query.project);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }
    if (!hasProjectAccess(project, currentUser)) {
      throw new AppError('You do not have access to this project.', 403);
    }
    filter.project = project._id;
  } else if (currentUser.role !== USER_ROLES.ADMIN) {
    const accessibleProjects = await Project.find({
      $or: [{ owner: currentUser._id }, { members: currentUser._id }],
    }).select('_id');

    const projectIds = accessibleProjects.map((p) => p._id);
    if (projectIds.length === 0) {
      return {
        issues: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
      };
    }
    filter.project = { $in: projectIds };
  }

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.type) filter.type = query.type;
  if (query.assignee) {
    assertValidObjectId(query.assignee, 'assignee ID');
    filter.assignee = query.assignee;
  }

  const trimmedSearch = (query.search || '').trim();
  if (trimmedSearch) {
    const regex = new RegExp(trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sortBy = ALLOWED_SORT_FIELDS.has(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const [issues, total] = await Promise.all([
    Issue.find(filter)
      .populate('project', PROJECT_FIELDS)
      .populate('reporter', USER_FIELDS)
      .populate('assignee', USER_FIELDS)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit),
    Issue.countDocuments(filter),
  ]);

  return {
    issues: issues.map(formatIssue),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

/**
 * Retrieves a single issue if the user has access to its project.
 */
export const getIssueById = async (issueId, currentUser) => {
  const issue = await findIssuePopulatedOrFail(issueId);

  if (!hasProjectAccess(issue.project, currentUser)) {
    throw new AppError('You do not have access to this issue.', 403);
  }

  return formatIssue(issue);
};

/**
 * Updates an issue if the user has access to its project.
 */
export const updateIssue = async (issueId, updates, currentUser) => {
  const issue = await findIssuePopulatedOrFail(issueId);

  if (!hasProjectAccess(issue.project, currentUser)) {
    throw new AppError('You do not have access to update this issue.', 403);
  }

  if (updates.assignee !== undefined) {
    if (!updates.assignee) {
      issue.assignee = null;
    } else {
      assertValidObjectId(updates.assignee, 'assignee ID');
      if (!isProjectMember(issue.project, updates.assignee)) {
        throw new AppError('Assignee must be a member of the project.', 400);
      }
      issue.assignee = updates.assignee;
    }
  }

  if (updates.title !== undefined) issue.title = updates.title;
  if (updates.description !== undefined) issue.description = updates.description;
  if (updates.status !== undefined) issue.status = updates.status;
  if (updates.priority !== undefined) issue.priority = updates.priority;
  if (updates.type !== undefined) issue.type = updates.type;
  if (updates.dueDate !== undefined) {
    issue.dueDate = updates.dueDate ? new Date(updates.dueDate) : null;
  }

  await issue.save();
  const updated = await findIssuePopulatedOrFail(issueId);
  return formatIssue(updated);
};

/**
 * Deletes an issue (allowed for issue reporter, project owner, or admin).
 */
export const deleteIssue = async (issueId, currentUser) => {
  const issue = await findIssuePopulatedOrFail(issueId);

  const userId = getIdString(currentUser);
  const isAdmin = currentUser.role === USER_ROLES.ADMIN;
  const isReporter = getIdString(issue.reporter) === userId;
  const isProjectOwner = getIdString(issue.project?.owner) === userId;

  if (!isAdmin && !isReporter && !isProjectOwner) {
    throw new AppError('Only the issue reporter, project owner, or an admin can delete this issue.', 403);
  }

  await Issue.deleteOne({ _id: issue._id });
};
