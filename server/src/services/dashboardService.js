import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import { ISSUE_PRIORITY_VALUES, ISSUE_STATUS_VALUES } from '../constants/issues.js';
import { USER_ROLES } from '../constants/roles.js';

/**
 * Computes workspace dashboard statistics scoped to projects accessible by the current user.
 */
export const getDashboardStats = async (currentUser) => {
  const projectFilter =
    currentUser.role === USER_ROLES.ADMIN
      ? {}
      : { $or: [{ owner: currentUser._id }, { members: currentUser._id }] };

  const projects = await Project.find(projectFilter).select('name members updatedAt').sort({ updatedAt: -1 });
  const projectIds = projects.map((p) => p._id);

  if (projectIds.length === 0) {
    return {
      summary: {
        totalProjects: 0,
        totalIssues: 0,
        openIssues: 0,
        inProgressIssues: 0,
        resolvedIssues: 0,
      },
      statusDistribution: ISSUE_STATUS_VALUES.map((status) => ({ status, count: 0 })),
      priorityDistribution: ISSUE_PRIORITY_VALUES.map((priority) => ({ priority, count: 0 })),
      projectSummaries: [],
      recentIssues: [],
    };
  }

  const [statusAgg, priorityAgg, projectAgg, recentIssues] = await Promise.all([
    Issue.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Issue.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Issue.aggregate([
      { $match: { project: { $in: projectIds } } },
      {
        $group: {
          _id: '$project',
          totalIssues: { $sum: 1 },
          openIssues: {
            $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] },
          },
          resolvedIssues: {
            $sum: { $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0] },
          },
        },
      },
    ]),
    Issue.find({ project: { $in: projectIds } })
      .populate('project', 'name')
      .populate('assignee', 'name')
      .sort({ updatedAt: -1 })
      .limit(5),
  ]);

  const statusMap = Object.fromEntries(statusAgg.map((item) => [item._id, item.count]));
  const priorityMap = Object.fromEntries(priorityAgg.map((item) => [item._id, item.count]));
  const projectMap = Object.fromEntries(
    projectAgg.map((item) => [item._id.toString(), item])
  );

  const statusDistribution = ISSUE_STATUS_VALUES.map((status) => ({
    status,
    count: statusMap[status] || 0,
  }));

  const priorityDistribution = ISSUE_PRIORITY_VALUES.map((priority) => ({
    priority,
    count: priorityMap[priority] || 0,
  }));

  const totalIssues = statusDistribution.reduce((sum, item) => sum + item.count, 0);

  const projectSummaries = projects.slice(0, 6).map((project) => {
    const stats = projectMap[project._id.toString()] || {};
    return {
      id: project._id.toString(),
      name: project.name,
      memberCount: Array.isArray(project.members) ? project.members.length : 0,
      totalIssues: stats.totalIssues || 0,
      openIssues: stats.openIssues || 0,
      resolvedIssues: stats.resolvedIssues || 0,
    };
  });

  const formattedRecentIssues = recentIssues.map((issue) => ({
    id: issue._id.toString(),
    title: issue.title,
    status: issue.status,
    priority: issue.priority,
    projectId: issue.project?._id?.toString() || '',
    projectName: issue.project?.name || '',
    assigneeName: issue.assignee?.name || 'Unassigned',
    updatedAt: issue.updatedAt,
  }));

  return {
    summary: {
      totalProjects: projects.length,
      totalIssues,
      openIssues: statusMap.open || 0,
      inProgressIssues: statusMap.in_progress || 0,
      resolvedIssues: statusMap.resolved || 0,
    },
    statusDistribution,
    priorityDistribution,
    projectSummaries,
    recentIssues: formattedRecentIssues,
  };
};
