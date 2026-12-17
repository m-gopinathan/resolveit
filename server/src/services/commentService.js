import Comment from '../models/Comment.js';
import Issue from '../models/Issue.js';
import { USER_ROLES } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';
import { assertValidObjectId } from '../utils/objectId.js';
import { recordActivity } from './activityService.js';
import { notifyUsers } from './notificationService.js';
import { hasProjectAccess } from './projectService.js';

const USER_FIELDS = 'name email role avatar';

const getIdString = (entity) => {
  if (!entity) return '';
  return (entity._id || entity).toString();
};

const formatComment = (comment) => ({
  id: getIdString(comment),
  issue: getIdString(comment.issue),
  content: comment.content,
  author: comment.author
    ? {
        id: getIdString(comment.author),
        name: comment.author.name,
        email: comment.author.email,
        role: comment.author.role,
        avatar: comment.author.avatar || '',
      }
    : null,
  createdAt: comment.createdAt,
  updatedAt: comment.updatedAt,
});

const findIssueWithProjectOrFail = async (issueId) => {
  assertValidObjectId(issueId, 'issue ID');
  const issue = await Issue.findById(issueId).populate('project', 'name owner members');
  if (!issue) {
    throw new AppError('Issue not found.', 404);
  }
  return issue;
};

/**
 * Lists chronological comments for an issue if the user has project access.
 */
export const listComments = async (issueId, currentUser) => {
  const issue = await findIssueWithProjectOrFail(issueId);

  if (!hasProjectAccess(issue.project, currentUser)) {
    throw new AppError('You do not have access to this issue.', 403);
  }

  const comments = await Comment.find({ issue: issue._id })
    .populate('author', USER_FIELDS)
    .sort({ createdAt: 1 });

  return comments.map(formatComment);
};

/**
 * Creates a comment on an issue and logs an activity entry.
 */
export const createComment = async (issueId, { content }, currentUser) => {
  const issue = await findIssueWithProjectOrFail(issueId);

  if (!hasProjectAccess(issue.project, currentUser)) {
    throw new AppError('You do not have access to comment on this issue.', 403);
  }

  const created = await Comment.create({
    issue: issue._id,
    author: currentUser._id,
    content,
  });

  await recordActivity({
    actorId: currentUser._id,
    action: 'comment_added',
    entityType: 'issue',
    entityId: issue._id,
    metadata: {
      issueTitle: issue.title,
    },
  });

  await notifyUsers({
    recipientIds: [issue.reporter, issue.assignee],
    actorId: currentUser._id,
    message: `${currentUser.name} commented on "${issue.title}"`,
    type: 'issue_commented',
    relatedIssueId: issue._id,
  });

  const populated = await Comment.findById(created._id).populate('author', USER_FIELDS);
  return formatComment(populated);
};

/**
 * Deletes a comment (allowed for comment author, project owner, or admin).
 */
export const deleteComment = async (issueId, commentId, currentUser) => {
  const issue = await findIssueWithProjectOrFail(issueId);
  assertValidObjectId(commentId, 'comment ID');

  if (!hasProjectAccess(issue.project, currentUser)) {
    throw new AppError('You do not have access to this issue.', 403);
  }

  const comment = await Comment.findById(commentId);
  if (!comment || getIdString(comment.issue) !== getIdString(issue)) {
    throw new AppError('Comment not found.', 404);
  }

  const userId = getIdString(currentUser);
  const isAdmin = currentUser.role === USER_ROLES.ADMIN;
  const isAuthor = getIdString(comment.author) === userId;
  const isProjectOwner = getIdString(issue.project?.owner) === userId;

  if (!isAdmin && !isAuthor && !isProjectOwner) {
    throw new AppError('You do not have permission to delete this comment.', 403);
  }

  await Comment.deleteOne({ _id: comment._id });
};
