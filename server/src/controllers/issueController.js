import {
  createIssue,
  deleteIssue,
  getIssueById,
  listIssues,
  updateIssue,
} from '../services/issueService.js';

export const create = async (req, res, next) => {
  try {
    const issue = await createIssue(req.body, req.user);
    res.status(201).json({
      success: true,
      message: 'Issue created successfully.',
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const result = await listIssues(req.user, req.query);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const issue = await getIssueById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const issue = await updateIssue(req.params.id, req.body, req.user);
    res.status(200).json({
      success: true,
      message: 'Issue updated successfully.',
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await deleteIssue(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: 'Issue deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
