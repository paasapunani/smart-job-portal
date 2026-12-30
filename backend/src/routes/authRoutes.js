const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { signToken, protect } = require('../middleware/authMiddleware');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return next();
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  headline: user.headline,
  location: user.location,
  bio: user.bio,
  skills: user.skills,
  resumeUrl: user.resumeUrl,
  companyName: user.companyName,
  createdAt: user.createdAt,
});

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }).withMessage('Name is too long'),
    body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/[A-Za-z]/)
      .withMessage('Password must contain at least one letter')
      .matches(/[0-9]/)
      .withMessage('Password must contain at least one number'),
    body('role').optional().isIn(['seeker', 'recruiter']).withMessage('Invalid role selection'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, role, companyName } = req.body;
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }
      const user = await User.create({
        name,
        email,
        password,
        role: role === 'recruiter' ? 'recruiter' : 'seeker',
        companyName: role === 'recruiter' ? (companyName || '').trim() : undefined,
      });
      const token = signToken(user);
      return res.status(201).json({ token, user: publicUser(user) });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Incorrect email or password' });
      }
      if (user.status === 'restricted') {
        return res.status(403).json({ message: 'This account has been restricted by an administrator' });
      }
      const token = signToken(user);
      return res.json({ token, user: publicUser(user) });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/me', protect, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
