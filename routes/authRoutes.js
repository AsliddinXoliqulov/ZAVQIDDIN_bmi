const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const {
  registerRules,
  loginRules,
  forgotRules,
  resetRules,
  handleValidationOr,
} = require('../middleware/validators');

router.get('/login', auth.showLogin);
router.post('/login', loginRules, handleValidationOr('/auth/login'), auth.postLogin);
router.get('/register', auth.showRegister);
router.post('/register', registerRules, handleValidationOr('/auth/register'), auth.postRegister);
router.get('/logout', auth.logout);

router.get('/forgot', auth.showForgot);
router.post('/forgot', forgotRules, handleValidationOr('/auth/forgot'), auth.postForgot);
router.get('/reset/:token', auth.showReset);
router.post(
  '/reset/:token',
  resetRules,
  handleValidationOr((req) => `/auth/reset/${req.params.token}`),
  auth.postReset
);

router.get('/google', auth.googleStart);
router.get('/google/callback', auth.googleCallback);

module.exports = router;
