import mongoose from 'mongoose';
import { Job } from '../models/Job.js';
import { SavedJob } from '../models/SavedJob.js';
import { Application } from '../models/Application.js';

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const VALID_EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid'];

// Accepts a single level string (legacy) or an array, returns unique valid levels
const normalizeExperienceLevels = (input) => {
  const list = Array.isArray(input) ? input : input ? [input] : [];
  return [
    ...new Set(
      list
        .map((level) => String(level).trim().toLowerCase())
        .filter((level) => VALID_EXPERIENCE_LEVELS.includes(level))
    )
  ];
};

/**
 * @desc    নতুন চাকরি পোস্ট করা
 * @route   POST /api/v1/jobs
 * @access  Protected (Only Employer)
 */
export const createJob = async (req, res) => {
  try {
    const {
      title,
      position,
      vacancies,
      description,
      companyName,
      companyLogo,
      location,
      workplaceType,
      jobType,
      category,
      experienceLevel,
      experienceLevels,
      salary,
      skillsRequired,
      deadline
    } = req.body;

    // ১. প্রয়োজনীয় ফিল্ড ভ্যালিডেশন
    if (!title || !description || !companyName || !location || !jobType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, companyName, location, and jobType.'
      });
    }

    if (vacancies !== undefined && (isNaN(Number(vacancies)) || Number(vacancies) < 1)) {
      return res.status(400).json({
        success: false,
        message: 'Vacancies must be at least 1.'
      });
    }

    const requestedLevels = normalizeExperienceLevels(experienceLevels);
    const pickedLevels = requestedLevels.length
      ? requestedLevels
      : normalizeExperienceLevels(experienceLevel);
    const finalLevels = pickedLevels.length ? pickedLevels : ['fresher'];

    // ২. নতুন চাকরি তৈরি (লগইন থাকা ইউজারকে employerId হিসেবে সেট করা)
    const job = await Job.create({
      employerId: req.user.id,
      title,
      position: (typeof position === 'string' && position.trim()) ? position.trim() : title,
      vacancies: vacancies ? Math.max(1, parseInt(vacancies, 10) || 1) : 1,
      description,
      companyName,
      companyLogo: companyLogo || '',
      location,
      workplaceType: workplaceType || 'onsite',
      jobType,
      category: category || 'IT & Software',
      experienceLevel: finalLevels[0],
      experienceLevels: finalLevels,
      salary: salary || { min: 0, max: 0, currency: 'BDT', isNegotiable: false },
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : [],
      deadline: deadline ? new Date(deadline) : null
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully.',
      data: job
    });
  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating job post.'
    });
  }
};

/**
 * @desc    সব চাকরি দেখা (সার্চ, ফিল্টার এবং পেজিনেশন সহ)
 * @route   GET /api/v1/jobs
 * @access  Public
 */
export const getAllJobs = async (req, res) => {
  try {
    const {
      search,
      jobType,
      category,
      workplaceType,
      experienceLevel,
      location,
      page = 1,
      limit = 10,
      sort = 'newest'
    } = req.query;

    // ফিল্টার অবজেক্ট তৈরি
    const query = {
      status: 'active',
      $or: [
        { deadline: null },
        { deadline: { $exists: false } },
        { deadline: { $gte: new Date() } }
      ]
    };

    const filterConditions = [];

    // ১. কি-ওয়ার্ড সার্চ (টাইটেল, কোম্পানি অথবা স্কিল দিয়ে)
    if (search) {
      const safeSearch = escapeRegex(search.trim());
      filterConditions.push({
        $or: [
          { title: { $regex: safeSearch, $options: 'i' } },
          { position: { $regex: safeSearch, $options: 'i' } },
          { companyName: { $regex: safeSearch, $options: 'i' } },
          { skillsRequired: { $regex: safeSearch, $options: 'i' } }
        ]
      });
    }

    // ২. স্পেসিফিক ফিল্টারিং
    if (jobType) {
      query.jobType = jobType;
    }
    if (category) {
      query.category = category;
    }
    if (workplaceType) {
      query.workplaceType = workplaceType;
    }
    if (experienceLevel) {
      filterConditions.push({
        $or: [
          { experienceLevels: experienceLevel },
          { experienceLevel: experienceLevel }
        ]
      });
    }
    if (location) {
      query.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
    }

    if (filterConditions.length) {
      query.$and = filterConditions;
    }

    // ৩. সর্টিং অপশন
    let sortOptions = { createdAt: -1 }; // ডিফল্ট: একদম নতুনগুলো আগে
    if (sort === 'salary_desc') {
      sortOptions = { 'salary.max': -1 };
    } else if (sort === 'salary_asc') {
      sortOptions = { 'salary.min': 1 };
    }

    // ৪. পেজিনেশন হিসাব
    const pageNumber = Math.max(1, parseInt(page, 10));
    const pageSize = Math.max(1, parseInt(limit, 10));
    const skip = (pageNumber - 1) * pageSize;

    const totalJobs = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('employerId', 'name email company')
      .sort(sortOptions)
      .skip(skip)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      totalJobs,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalJobs / pageSize),
      data: jobs
    });
  } catch (error) {
    console.error('Get All Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching jobs.'
    });
  }
};

/**
 * @desc    নির্দিষ্ট একটি চাকরির বিস্তারিত দেখা
 * @route   GET /api/v1/jobs/:id
 * @access  Public
 */
export const getJobById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.'
      });
    }

    const job = await Job.findById(req.params.id).populate('employerId', 'name email company');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opening not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error('Get Job By ID Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching job details.'
    });
  }
};

/**
 * @desc    চাকরিদাতা তার নিজের পোস্ট করা চাকরিগুলো দেখা
 * @route   GET /api/v1/jobs/my/posted-jobs
 * @access  Protected (Only Employer)
 */
export const getMyPostedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employerId: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: jobs.length,
      data: jobs
    });
  } catch (error) {
    console.error('Get My Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching your jobs.'
    });
  }
};

/**
 * @desc    চাকরি এডিট/আপডেট করা
 * @route   PUT /api/v1/jobs/:id
 * @access  Protected (Only Owner Employer)
 */
export const updateJob = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.'
      });
    }

    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job post not found.'
      });
    }

    // ভেরিফাই করা: যে পোস্ট করেছে শুধু সে-ই এডিট করতে পারবে
    if (job.employerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not authorized to update this job post.'
      });
    }

    // Whitelist allowed fields to prevent mass assignment
    const allowedFields = [
      'title',
      'position',
      'vacancies',
      'description',
      'companyName',
      'companyLogo',
      'location',
      'workplaceType',
      'jobType',
      'category',
      'experienceLevel',
      'experienceLevels',
      'salary',
      'skillsRequired',
      'status',
      'deadline'
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Keep legacy single level in sync with the multi-select list
    if (req.body.experienceLevels !== undefined || req.body.experienceLevel !== undefined) {
      const requested = normalizeExperienceLevels(req.body.experienceLevels);
      const picked = requested.length
        ? requested
        : normalizeExperienceLevels(req.body.experienceLevel);
      if (picked.length) {
        updates.experienceLevels = picked;
        updates.experienceLevel = picked[0];
      }
    }

    job = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Job updated successfully.',
      data: job
    });
  } catch (error) {
    console.error('Update Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating job.'
    });
  }
};

/**
 * @desc    চাকরি ডিলিট করা
 * @route   DELETE /api/v1/jobs/:id
 * @access  Protected (Only Owner Employer)
 */
export const deleteJob = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.'
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job post not found.'
      });
    }

    // ভেরিফাই করা: যে পোস্ট করেছে শুধু সে-ই ডিলিট করতে পারবে
    if (job.employerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not authorized to delete this job post.'
      });
    }

    // Preserve application history if applicants already exist
    const hasApplications = await Application.exists({ jobId: job._id });
    if (hasApplications) {
      job.status = 'closed';
      await job.save();
      return res.status(200).json({
        success: true,
        archived: true,
        message: 'Job has existing applications and was closed to preserve application history.',
        data: job
      });
    }

    await SavedJob.deleteMany({ jobId: job._id });
    await job.deleteOne();

    res.status(200).json({
      success: true,
      archived: false,
      message: 'Job deleted successfully.'
    });
  } catch (error) {
    console.error('Delete Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while deleting job.'
    });
  }
};

/**
 * @desc    চাকরি সেভ/বুকমার্ক করা
 * @route   POST /api/v1/jobs/save/:id
 * @access  Protected (Seeker Only)
 */
export const toggleSaveJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const seekerId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.'
      });
    }

    const jobExists = await Job.exists({ _id: jobId });
    if (!jobExists) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      });
    }

    const existingSave = await SavedJob.findOne({ seekerId, jobId });

    if (existingSave) {
      await existingSave.deleteOne();
      return res.status(200).json({
        success: true,
        saved: false,
        message: 'Job removed from saved list.'
      });
    }

    await SavedJob.create({ seekerId, jobId });
    res.status(201).json({
      success: true,
      saved: true,
      message: 'Job saved successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while saving job.'
    });
  }
};

/**
 * @desc    প্রার্থী তার সেভ করা চাকরির তালিকা দেখা
 * @route   GET /api/v1/jobs/saved/all
 * @access  Protected (Seeker Only)
 */
export const getMySavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ seekerId: req.user.id })
      .populate('jobId')
      .sort({ createdAt: -1 });

    const validJobs = savedJobs.map((item) => item.jobId).filter(Boolean);

    res.status(200).json({
      success: true,
      total: validJobs.length,
      data: validJobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching saved jobs.'
    });
  }
};

/**
 * @desc    Get jobs whose deadline expired within the last 10 days
 * @route   GET /api/v1/jobs/history/expired
 * @access  Protected
 */
export const getExpiredJobsHistory = async (req, res) => {
  try {
    const now = new Date();
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

    const expiredJobs = await Job.find({
      deadline: { $ne: null, $lt: now, $gte: tenDaysAgo }
    }).sort({ deadline: -1 });

    res.status(200).json({
      success: true,
      total: expiredJobs.length,
      data: expiredJobs
    });
  } catch (error) {
    console.error('Get Expired Jobs History Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching expired jobs history.'
    });
  }
};
