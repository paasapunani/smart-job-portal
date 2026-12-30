const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return next();
};

// Public job search with keyword, category, location, work type filters
router.get(
  '/',
  [
    query('keyword').optional().trim().escape(),
    query('category').optional().trim().escape(),
    query('location').optional().trim().escape(),
    query('workType').optional().isIn(['', 'Remote', 'On-site', 'Hybrid']),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { keyword, category, location, workType } = req.query;
      const filter = { status: 'open' };

      if (category) filter.category = category;
      if (workType) filter.workType = workType;
      if (location) filter.location = new RegExp(location.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i');
      if (keyword) {
        filter.$or = [
          { title: new RegExp(keyword.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i') },
          { company: new RegExp(keyword.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i') },
        ];
      }

      const jobs = await Job.find(filter)
        .sort({ createdAt: -1 })
        .limit(100)
        .populate('recruiter', 'name companyName');
      return res.json({ jobs, count: jobs.length });
    } catch (err) {
      return next(err);
    }
  }
);

// Featured jobs for the homepage
router.get('/featured', async (req, res, next) => {
  try {
    const jobs = await Job.find({ status: 'open' })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('recruiter', 'name companyName');
    return res.json({ jobs });
  } catch (err) {
    return next(err);
  }
});

// Jobs belonging to the signed-in recruiter (including closed ones)
router.get('/mine', protect, restrictTo('recruiter', 'admin'), async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { recruiter: req.user._id };
    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: '$job', total: { $sum: 1 }, shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] } } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c]));
    const jobsWithCounts = jobs.map((j) => ({
      ...j.toObject(),
      applicantCount: countMap.get(j._id.toString())?.total || 0,
      shortlistedCount: countMap.get(j._id.toString())?.shortlisted || 0,
    }));
    return res.json({ jobs: jobsWithCounts });
  } catch (err) {
    return next(err);
  }
});

// Single job detail
router.get('/:id', async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name companyName');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    return res.json({ job });
  } catch (err) {
    return next(err);
  }
});

const jobValidation = [
  body('title').trim().notEmpty().withMessage('Job title is required').isLength({ max: 120 }).withMessage('Title is too long'),
  body('company').trim().notEmpty().withMessage('Company name is required').isLength({ max: 120 }).withMessage('Company name is too long'),
  body('description').trim().notEmpty().withMessage('Job description is required').isLength({ max: 6000 }).withMessage('Description is too long'),
  body('category').notEmpty().withMessage('Category is required'),
  body('location').optional().trim().isLength({ max: 120 }).withMessage('Location is too long'),
  body('salaryMin').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Minimum salary must be a positive number'),
  body('salaryMax').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('Maximum salary must be a positive number'),
];

router.post(
  '/',
  protect,
  restrictTo('recruiter', 'admin'),
  jobValidation,
  validate,
  async (req, res, next) => {
    try {
      const { title, company, description, requirements, category, location, workType, employmentType, salaryMin, salaryMax, experienceLevel } = req.body;
      const job = await Job.create({
        title,
        company: req.user.role === 'admin' ? company : req.user.companyName || company,
        description,
        requirements: Array.isArray(requirements) ? requirements.filter(Boolean) : [],
        category,
        location: location || 'Remote',
        workType,
        employmentType,
        experienceLevel,
        salaryMin: salaryMin || null,
        salaryMax: salaryMax || null,
        recruiter: req.user._id,
      });
      return res.status(201).json({ job });
    } catch (err) {
      return next(err);
    }
  }
);

// Only the owning recruiter (or an admin) can update
router.put('/:id', protect, restrictTo('recruiter', 'admin'), jobValidation, validate, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own job postings' });
    }
    const allowed = ['title', 'company', 'description', 'requirements', 'category', 'location', 'workType', 'employmentType', 'experienceLevel', 'salaryMin', 'salaryMax', 'status'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });
    await job.save();
    return res.json({ job });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', protect, restrictTo('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own job postings' });
    }
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    return res.json({ message: 'Job posting removed' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
