const express = require('express');
const { body, validationResult } = require('express-validator');
const Application = require('../models/Application');
const Job = require('../models/Job');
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

// Seeker: submit an application
router.post(
  '/',
  protect,
  restrictTo('seeker'),
  [
    body('jobId').notEmpty().withMessage('Job is required'),
    body('coverLetter').optional().trim().isLength({ max: 3000 }).withMessage('Cover letter is too long'),
    body('resumeUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Resume link must be a valid URL'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { jobId, coverLetter, resumeUrl } = req.body;
      const job = await Job.findById(jobId);
      if (!job) return res.status(404).json({ message: 'Job not found' });
      if (job.status !== 'open') {
        return res.status(400).json({ message: 'This job is no longer accepting applications' });
      }
      const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
      if (existing) {
        return res.status(409).json({ message: 'You have already applied to this job' });
      }
      const application = await Application.create({
        job: jobId,
        applicant: req.user._id,
        coverLetter: coverLetter || '',
        resumeUrl: resumeUrl || req.user.resumeUrl || '',
      });
      return res.status(201).json({ application });
    } catch (err) {
      return next(err);
    }
  }
);

// Seeker: track my applications
router.get('/mine', protect, restrictTo('seeker'), async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .sort({ createdAt: -1 })
      .populate({ path: 'job', select: 'title company location category workType status' });
    return res.json({ applications });
  } catch (err) {
    return next(err);
  }
});

// Recruiter: applicants for one of my jobs
router.get('/job/:jobId', protect, restrictTo('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== 'admin' && job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only view applicants for your own postings' });
    }
    const applications = await Application.find({ job: req.params.jobId })
      .sort({ createdAt: -1 })
      .populate('applicant', 'name email headline skills resumeUrl location');
    return res.json({ applications, job });
  } catch (err) {
    return next(err);
  }
});

// Recruiter/admin: shortlist, reject or hire
router.put(
  '/:id/status',
  protect,
  restrictTo('recruiter', 'admin'),
  [body('status').isIn(['pending', 'shortlisted', 'rejected', 'hired']).withMessage('Invalid status')],
  validate,
  async (req, res, next) => {
    try {
      const application = await Application.findById(req.params.id).populate('job', 'recruiter title');
      if (!application) return res.status(404).json({ message: 'Application not found' });
      if (req.user.role !== 'admin' && application.job.recruiter.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only manage applications for your own postings' });
      }
      application.status = req.body.status;
      await application.save();
      return res.json({ application });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
