export const ISSUE_TYPES = Object.freeze({
  BUG: 'bug',
  FEATURE: 'feature',
  IMPROVEMENT: 'improvement',
  TASK: 'task',
});

export const ISSUE_TYPE_VALUES = Object.freeze(Object.values(ISSUE_TYPES));

export const ISSUE_STATUSES = Object.freeze({
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
});

export const ISSUE_STATUS_VALUES = Object.freeze(Object.values(ISSUE_STATUSES));

export const ISSUE_PRIORITIES = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
});

export const ISSUE_PRIORITY_VALUES = Object.freeze(Object.values(ISSUE_PRIORITIES));
