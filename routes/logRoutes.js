const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const { requireRole } = require('../middleware/requireRole');
const log = require('../controllers/logController');

router.get('/', requireAuth, requireRole('admin', 'auditor', 'operator'), log.list);

module.exports = router;
