const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const { requireProcessEditor, blockAuditorWrite } = require('../middleware/requireRole');
const proc = require('../controllers/processController');
const { processRules, handleValidationOr } = require('../middleware/validators');

router.get('/', requireAuth, proc.list);

router.get('/new', requireAuth, requireProcessEditor, proc.showNew);
router.post('/', requireAuth, requireProcessEditor, blockAuditorWrite, processRules, handleValidationOr('/processes/new'), proc.create);

router.get('/:id/edit', requireAuth, requireProcessEditor, proc.showEdit);
router.post(
  '/:id/update',
  requireAuth,
  requireProcessEditor,
  blockAuditorWrite,
  processRules,
  handleValidationOr((req) => `/processes/${req.params.id}/edit`),
  proc.update
);
router.post('/:id/delete', requireAuth, requireProcessEditor, blockAuditorWrite, proc.remove);

module.exports = router;
