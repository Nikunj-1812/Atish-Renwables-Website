const express = require('express');

const {
  createProject,
  deleteAllProjects,
  deleteProject,
  getProjectDetail,
  getProjects,
  seedDefaultProjects,
  updateProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getProjects);
router.get('/:id', getProjectDetail);

router.use(protect);

router.post('/seed-defaults', seedDefaultProjects);
router.post('/', createProject);
router.delete('/', deleteAllProjects);
router.patch('/:id', updateProject);
router.delete('/:id', deleteProject);

module.exports = router;