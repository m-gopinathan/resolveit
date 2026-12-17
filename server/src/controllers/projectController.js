import {
  addProjectMember,
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  removeProjectMember,
  updateProject,
} from '../services/projectService.js';

export const create = async (req, res, next) => {
  try {
    const project = await createProject(req.body, req.user);
    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

export const list = async (req, res, next) => {
  try {
    const projects = await listProjects(req.user, { search: req.query.search || '' });
    res.status(200).json({
      success: true,
      data: { projects },
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const project = await getProjectById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const project = await updateProject(req.params.id, req.body, req.user);
    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await deleteProject(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const project = await addProjectMember(req.params.id, req.body, req.user);
    res.status(200).json({
      success: true,
      message: 'Member added successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const project = await removeProjectMember(req.params.id, req.params.userId, req.user);
    res.status(200).json({
      success: true,
      message: 'Member removed successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};
