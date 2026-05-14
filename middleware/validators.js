const { body, param, validationResult } = require('express-validator');

/** Validatsiya xatolari bo‘lsa, ko‘rsatilgan sahifaga qaytadi (string yoki (req)=>string) */
function handleValidationOr(redirectPath = '/') {
  return (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const msg = errors
        .array()
        .map((e) => e.msg)
        .join(' ');
      req.setFlash?.('error', msg);
      const dest = typeof redirectPath === 'function' ? redirectPath(req) : redirectPath;
      return res.redirect(dest);
    }
    next();
  };
}

const registerRules = [
  body('full_name').trim().isLength({ min: 2, max: 120 }).withMessage('To‘liq ism 2–120 belgi.'),
  body('username')
    .trim()
    .isLength({ min: 3, max: 40 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Login faqat harf, raqam va _.'),
  body('email').isEmail().normalizeEmail().withMessage('Email noto‘g‘ri.'),
  body('password').isLength({ min: 8 }).withMessage('Parol kamida 8 belgi.'),
];

const loginRules = [
  body('username').trim().notEmpty().withMessage('Login kiriting.'),
  body('password').notEmpty().withMessage('Parol kiriting.'),
];

const processRules = [
  body('process_name').trim().isLength({ min: 2, max: 200 }).withMessage('Jarayon nomi 2–200 belgi.'),
  body('department').trim().isLength({ min: 2, max: 120 }),
  body('protection_type').trim().isLength({ min: 2, max: 200 }),
  body('responsible_person').trim().isLength({ min: 2, max: 120 }),
  body('status')
    .isIn(['faol', 'nofaol', "ko'rib chiqilmoqda", 'reja'])
    .withMessage("Status noto'g'ri."),
  body('note').optional({ checkFalsy: true }).isLength({ max: 2000 }),
];

const forgotRules = [body('email').isEmail().normalizeEmail().withMessage('Email noto‘g‘ri.')];

const resetRules = [
  param('token').trim().isLength({ min: 10 }).withMessage('Token noto‘g‘ri.'),
  body('password').isLength({ min: 8 }).withMessage('Parol kamida 8 belgi.'),
  body('password2').custom((v, { req }) => v === req.body.password).withMessage('Parollar mos kelmaydi.'),
];

module.exports = {
  handleValidationOr,
  registerRules,
  loginRules,
  processRules,
  forgotRules,
  resetRules,
};
