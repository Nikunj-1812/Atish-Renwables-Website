const {
  createTeamMember: createTeamMemberRecord,
  deleteAllTeamMembers: deleteAllTeamMemberRecords,
  deleteTeamMember: deleteTeamMemberRecord,
  getTeamMemberById,
  listTeamMembers,
  updateTeamMember: updateTeamMemberRecord,
} = require('../services/teamService');
const { isValidObjectId, validateTeamPayload } = require('../utils/requestValidators');
const { sendError, sendSuccess } = require('../utils/apiResponse');

const normalizeTeamMember = (member) => ({
  _id: member._id,
  name: member.name,
  role: member.role,
  imageUrl: member.imageUrl,
  phone: member.phone || '',
  email: member.email || '',
  virtualCardLink: member.virtualCardLink || '',
  isDefault: Boolean(member.isDefault),
  createdAt: member.createdAt,
});

const getTeam = async (req, res) => {
  try {
    const teamMembers = await listTeamMembers({ search: req.query.search });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Team fetched successfully.',
      data: {
        teamMembers: teamMembers.map(normalizeTeamMember),
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to fetch team.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const getTeamDetail = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid team member id.',
      });
    }

    const member = await getTeamMemberById(id);

    if (!member) {
      return sendError(res, {
        statusCode: 404,
        message: 'Team member not found.',
      });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Team member fetched successfully.',
      data: normalizeTeamMember(member),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to fetch team member.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const createTeamMember = async (req, res) => {
  try {
    const errors = validateTeamPayload(req.body, { requireImageUrl: true });
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid team payload.',
        errors,
      });
    }

    const member = await createTeamMemberRecord({
      name: req.body.name.trim(),
      role: req.body.role.trim(),
      imageUrl: req.body.imageUrl.trim(),
      phone: typeof req.body.phone === 'string' ? req.body.phone.trim() : '',
      email: typeof req.body.email === 'string' ? req.body.email.trim() : '',
      virtualCardLink: typeof req.body.virtualCardLink === 'string' ? req.body.virtualCardLink.trim() : '',
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Team member created successfully.',
      data: normalizeTeamMember(member),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to create team member.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const updateTeamMember = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid team member id.',
      });
    }

    const errors = validateTeamPayload(req.body, { requireImageUrl: false, partial: true });
    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid team payload.',
        errors,
      });
    }

    const existingMember = await getTeamMemberById(id);
    if (!existingMember) {
      return sendError(res, {
        statusCode: 404,
        message: 'Team member not found.',
      });
    }

    const allowedUpdate = {
      imageUrl: req.body.imageUrl ? req.body.imageUrl.trim() : existingMember.imageUrl,
    };

    if (req.body.name !== undefined) allowedUpdate.name = req.body.name.trim();
    if (req.body.role !== undefined) allowedUpdate.role = req.body.role.trim();
    if (req.body.phone !== undefined) allowedUpdate.phone = String(req.body.phone || '').trim();
    if (req.body.email !== undefined) allowedUpdate.email = String(req.body.email || '').trim();
    if (req.body.virtualCardLink !== undefined) allowedUpdate.virtualCardLink = String(req.body.virtualCardLink || '').trim();

    const updatedMember = await updateTeamMemberRecord(id, allowedUpdate);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Team member updated successfully.',
      data: normalizeTeamMember(updatedMember),
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to update team member.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const deleteTeamMember = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid team member id.',
      });
    }

    const deletedMember = await deleteTeamMemberRecord(id);

    if (!deletedMember) {
      return sendError(res, {
        statusCode: 404,
        message: 'Team member not found.',
      });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Team member deleted successfully.',
      data: { deleted: true },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message || 'Failed to delete team member.',
      errors: error.message ? [error.message] : undefined,
    });
  }
};

const deleteAllTeamMembers = async (req, res) => {
  try {
    const result = await deleteAllTeamMemberRecords();
    return sendSuccess(res, {
      statusCode: 200,
      message: `Deleted ${result.deletedCount} team member(s) successfully.`,
      data: result,
    });
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to delete all team members.',
    });
  }
};

module.exports = {
  createTeamMember,
  deleteAllTeamMembers,
  deleteTeamMember,
  getTeam,
  getTeamDetail,
  updateTeamMember,
};