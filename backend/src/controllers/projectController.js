const {
  createProject: createProjectRecord,
  deleteAllProjects: deleteAllProjectRecords,
  deleteProject: deleteProjectRecord,
  getProjectById,
  listProjects,
  seedDefaultProjects: seedDefaultProjectRecords,
  updateProject: updateProjectRecord,
} = require('../services/projectService');
const { isValidObjectId, validateProjectPayload } = require('../utils/requestValidators');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const normalizeProject = (project) => ({
  _id: project._id,
  projectName: project.projectName,
  imageUrl: project.imageUrl,
  location: project.location,
  city: project.city,
  district: project.district,
  category: project.category,
  systemSizeKw: project.systemSizeKw,
  description: project.description,
  caseStudy: project.caseStudy || '',
  isMegaProject: Boolean(project.isMegaProject),
  isDefault: Boolean(project.isDefault),
  createdAt: project.createdAt,
});

const getProjects = async (req, res) => {
  try {
    const projects = await listProjects({
      search: req.query.search,
      category: req.query.category,
      megaProject: req.query.megaProject,
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Projects fetched successfully.',
      data: {
        projects: projects.map(normalizeProject),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to fetch projects.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const getProjectDetail = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid project id.',
      });
    }

    const project = await getProjectById(id);

    if (!project) {
      return sendError(res, {
        statusCode: 404,
        message: 'Project not found.',
      });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Project fetched successfully.',
      data: normalizeProject(project),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to fetch project.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const createProject = async (req, res) => {
  try {
    const errors = validateProjectPayload(req.body, { requireImageUrl: true });
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid project payload.',
        errors,
      });
    }

    const project = await createProjectRecord({
      projectName: req.body.projectName.trim(),
      imageUrl: req.body.imageUrl.trim(),
      location: req.body.location.trim(),
      city: req.body.city.trim(),
      district: req.body.district.trim(),
      category: String(req.body.category).trim(),
      systemSizeKw: Number(req.body.systemSizeKw),
      description: req.body.description.trim(),
      caseStudy: typeof req.body.caseStudy === 'string' ? req.body.caseStudy.trim() : '',
      isMegaProject: req.body.isMegaProject === true || req.body.isMegaProject === 'true',
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Project created successfully.',
      data: normalizeProject(project),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to create project.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid project id.',
      });
    }

    const errors = validateProjectPayload(req.body, { requireImageUrl: false, partial: true });
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid project payload.',
        errors,
      });
    }

    const existingProject = await getProjectById(id);
    if (!existingProject) {
      return sendError(res, {
        statusCode: 404,
        message: 'Project not found.',
      });
    }

    const allowedUpdate = {
      imageUrl: req.body.imageUrl ? req.body.imageUrl.trim() : existingProject.imageUrl,
    };

    if (req.body.projectName !== undefined) allowedUpdate.projectName = req.body.projectName.trim();
    if (req.body.location !== undefined) allowedUpdate.location = req.body.location.trim();
    if (req.body.city !== undefined) allowedUpdate.city = req.body.city.trim();
    if (req.body.district !== undefined) allowedUpdate.district = req.body.district.trim();
    if (req.body.category !== undefined) allowedUpdate.category = String(req.body.category).trim();
    if (req.body.systemSizeKw !== undefined) allowedUpdate.systemSizeKw = Number(req.body.systemSizeKw);
    if (req.body.description !== undefined) allowedUpdate.description = req.body.description.trim();
    if (req.body.caseStudy !== undefined) allowedUpdate.caseStudy = String(req.body.caseStudy || '').trim();
    if (req.body.isMegaProject !== undefined) {
      allowedUpdate.isMegaProject = req.body.isMegaProject === true || req.body.isMegaProject === 'true';
    }

    const updatedProject = await updateProjectRecord(id, allowedUpdate);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Project updated successfully.',
      data: normalizeProject(updatedProject),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to update project.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid project id.',
      });
    }

    const deletedProject = await deleteProjectRecord(id);

    if (!deletedProject) {
      return sendError(res, {
        statusCode: 404,
        message: 'Project not found.',
      });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Project deleted successfully.',
      data: { deleted: true },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to delete project.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const seedDefaultProjects = async (req, res) => {
  try {
    const result = await seedDefaultProjectRecords();
    return sendSuccess(res, {
      statusCode: 200,
      message:
        result.insertedCount > 0
          ? `Imported ${result.insertedCount} default projects.`
          : 'All default projects are already loaded.',
      data: result,
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to seed default projects.',
    });
  }
};

const deleteAllProjects = async (req, res) => {
  try {
    const result = await deleteAllProjectRecords();
    return sendSuccess(res, {
      statusCode: 200,
      message: `Deleted ${result.deletedCount} project(s) successfully.`,
      data: result,
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to delete all projects.',
    });
  }
};

module.exports = {
  createProject,
  deleteAllProjects,
  deleteProject,
  getProjectDetail,
  getProjects,
  seedDefaultProjects,
  updateProject,
};