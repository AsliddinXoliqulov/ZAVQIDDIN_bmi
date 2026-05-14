const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const profile = require('../controllers/profileController');

router.get('/', requireAuth, profile.show);

module.exports = router;
