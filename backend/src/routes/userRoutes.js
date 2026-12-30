const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return next();
};

// Update my profile
router.put(
  '/me',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('headline').optional().trim().isLength({ max: 120 }).withMessage('Headline is too long'),
    body('location').optional().trim().isLength({ max: 120 }).withMessage('Location is too long'),
    body('bio').optional().trim().isLength({ max: 2000 }).withMessage('Bio is too long'),
    body('resumeUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Resume link must be a valid URL'),
    body('companyName').optional().trim().isLength({ max: 120 }).withMessage('Company name is too long'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);
      const allowed = ['name', 'headline', 'location', 'bio', 'resumeUrl', 'companyName'];
      allowed.forEach((field) => {
        if (req.body[field] !== undefined) user[field] = req.body[field];
      });
      if (Array.isArray(req.body.skills)) {
        user.skills = req.body.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 30);
      }
      await user.save();
      return res.json({
        user: {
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
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Admin: list users
router.get('/', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && ['seeker', 'recruiter', 'admin'].includes(role)) filter.role = role;
    if (search) {
      const rx = new RegExp(String(search).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { companyName: rx }];
    }
    const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

// Admin: restrict or restore an account
router.put(
  '/:id/status',
  protect,
  restrictTo('admin'),
  [body('status').isIn(['active', 'restricted']).withMessage('Invalid status')],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      if (user._id.toString() === req.user._id.toString()) {
        return res.status(400).json({ message: 'You cannot restrict your own account' });
      }
      user.status = req.body.status;
      await user.save();
      return res.json({ message: `Account ${user.status === 'restricted' ? 'restricted' : 'restored'}` });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
