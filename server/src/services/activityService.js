import ActivityLog from '../models/ActivityLog.js';
import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import { USER_ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';
import { hasProjectAccess } from './projectService.js';

const USER_FIELDS = 'name email role avatar';

const getIdString = (entity) => {
  if (!entity) return '';
  return (entity._id || entity).toString();
};

const formatActivity = (log) => ({
  id: getIdString(log),
  actor: log.actor
    ? {
        id: getIdString(log.actor),
        name: log.actor.name,
        email: log.actor.email,
        role: log.actor.role,
        avatar: log.actor.avatar || '',
      }
    : null,
  action: log.action,
  entityType: log.entityType,
  entityId: getIdString(log.entityId),
  metadata: log.metadata || {},
  createdAt: log.createdAt,
});

/**
 * Records an audit/activity log entry.
 */
export const recordActivity = async ({ actorId, action, entityType, entityId, metadata = {} }) => {
  return ActivityLog.create({
    actor: actorId,
    action,
    entityType,
    entityId,
    metadata,
  });
};

/**
 * Lists activity logs scoped to an entity or to projects accessible by the user.
 */
export const listActivity = async (currentUser, query = {}) => {
  const filter = {};

  if (query.entityId) {
    assertValidObjectId(query.entityId, 'entity ID');
    const entityType = query.entityType || 'issue';

    if (entityType === 'issue') {
      const issue = await Issue.findById(query.entityId).populate('project', 'owner members');
      if (!issue) {
        throw new AppError('Issue not found.', 404);
      }
      if (!hasProjectAccess(issue.project, currentUser)) {
        throw new AppError('You do not have access to this issue activity.', 403);
      }
    } else if (entityType === 'project') {
      const project = await Project.findById(query.entityId);
      if (!project) {
        throw new AppError('Project not found.', 404);
      }
      if (!hasProjectAccess(project, currentUser)) {
        throw new AppError('You do not have access to this project activity.', 403);
      }
    }

    filter.entityType = entityType;
    filter.entityId = query.entityId;
  } else if (currentUser.role !== USER_ROLES.ADMIN) {
    const projects = await Project.find({
      $or: [{ owner: currentUser._id }, { members: currentUser._id }],
    }).select('_id');

    const projectIds = projects.map((p) => p._id);
    if (projectIds.length === 0) {
      return {
        activities: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      };
    }

    const issues = await Issue.find({ project: { $in: projectIds } }).select('_id');
    const issueIds = issues.map((i) => i._id);

    filter.$or = [
      { entityType: 'project', entityId: { $in: projectIds } },
      { entityType: 'issue', entityId: { $in: issueIds } },
    ];
  }

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    ActivityLog.find(filter)
      .populate('actor', USER_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ActivityLog.countDocuments(filter),
  ]);

  return {
    activities: logs.map(formatActivity),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};
