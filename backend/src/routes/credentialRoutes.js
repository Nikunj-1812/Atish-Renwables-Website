const express = require('express');

const {
  createCredential,
  deleteCredential,
  getAdminCredentials,
  getCredentials,
  updateCredential,
} = require('../controllers/credentialController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getCredentials);

router.use(protect);

router.get('/admin', getAdminCredentials);
router.post('/', createCredential);
router.patch('/:id', updateCredential);
router.delete('/:id', deleteCredential);

module.exports = router;

