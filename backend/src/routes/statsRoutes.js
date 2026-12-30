const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin: platform statistics
router.get('/platform', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const [totalUsers, totalSeekers, totalRecruiters, totalJobs, openJobs, totalApplications] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'seeker' }),
      User.countDocuments({ role: 'recruiter' }),
      Job.countDocuments({}),
      Job.countDocuments({ status: 'open' }),
      Application.countDocuments({}),
    ]);

    const byCategory = await Job.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
    const byStatus = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const latestUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt');

    return res.json({
      stats: {
        totalUsers,
        totalSeekers,
        totalRecruiters,
        totalJobs,
        openJobs,
        totalApplications,
        jobsByCategory: byCategory,
        applicationsByStatus: byStatus,
        latestUsers,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
