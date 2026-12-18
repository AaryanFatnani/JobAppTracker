const express = require('express');
const {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationsController');

const router = express.Router();

router.route('/')
  .get(getApplications)
  .post(createApplication);
router.route('/:id')
  .put(updateApplication)
  .delete(deleteApplication);

module.exports = router;
