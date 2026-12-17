import {
  createComment,
  deleteComment,
  listComments,
} from '../services/commentService.js';

export const list = async (req, res, next) => {
  try {
    const comments = await listComments(req.params.issueId, req.user);
    res.status(200).json({
      success: true,
      data: { comments },
    });
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const comment = await createComment(req.params.issueId, req.body, req.user);
    res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      data: { comment },
    });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await deleteComment(req.params.issueId, req.params.commentId, req.user);
    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
