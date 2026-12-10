const express = require('express');

const {
  createTestimonial,
  deleteTestimonial,
  getAdminTestimonials,
  getTestimonials,
  updateTestimonial,
} = require('../controllers/testimonialController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getTestimonials);

router.use(protect);

router.get('/admin', getAdminTestimonials);
router.post('/', createTestimonial);
router.patch('/:id', updateTestimonial);
router.delete('/:id', deleteTestimonial);

module.exports = router;

