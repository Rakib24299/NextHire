import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { Notification } from '../models/Notification.js';

const ALLOWED_STATUS_TRANSITIONS = {
  pending: ['pending', 'reviewing', 'shortlisted', 'rejected'],
  reviewing: ['reviewing', 'shortlisted', 'rejected'],
  shortlisted: ['shortlisted', 'rejected'],
  rejected: ['rejected']
};

/**
 * @desc    চাকরিতে আবেদন করা
 * @route   POST /api/v1/applications/apply/:jobId
 * @access  Protected (Seeker Only)
 */
export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.'
      });
    }
    const { resumeUrl, coverNote } = req.body;
    const seekerId = req.user.id;

    // ১. রেজুমে লিংক চেক
    if (!resumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid resume URL or PDF link.'
      });
    }

    // ২. চাকরিটি ডাটাবেজে আছে কি না এবং একটিভ কি না
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'The job you are applying for does not exist.'
      });
    }

    if (job.status === 'closed') {
      return res.status(400).json({
        success: false,
        message: 'Applications for this job opening are now closed.'
      });
    }

    if (job.deadline && new Date(job.deadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this job has passed.'
      });
    }

    // ৩. পূর্বে আবেদন করা হয়েছে কি না চেক (ডুপ্লিকেট প্রতিরোধ)
    const existingApplication = await Application.findOne({ jobId, seekerId });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an application for this job opening.'
      });
    }

    // ৪. আবেদন তৈরি করা
    const application = await Application.create({
      jobId,
      seekerId,
      employerId: job.employerId,
      resumeUrl,
      coverNote: coverNote || '',
      status: 'pending'
    });

    // ৫. জবের কাউন্টার ১ বাড়ানো
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

    // Create notifications for Seeker and Employer (non-blocking)
    try {
      await Notification.insertMany([
        {
          recipient: seekerId,
          type: 'application_submitted',
          title: 'Application Submitted',
          message: `You applied for "${job.title}" at ${job.companyName}.`,
          relatedJob: job._id,
          relatedApplication: application._id
        },
        {
          recipient: job.employerId,
          type: 'new_application',
          title: 'New Applicant Received',
          message: `A new candidate applied for "${job.title}".`,
          relatedJob: job._id,
          relatedApplication: application._id
        }
      ]);
    } catch (notifyErr) {
      console.error('Notification Error (applyToJob):', notifyErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: application
    });
  } catch (error) {
    console.error('Apply Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while submitting application.'
    });
  }
};

/**
 * @desc    প্রার্থী তার করা সমস্ত আবেদন এবং স্ট্যাটাস দেখা
 * @route   GET /api/v1/applications/my-applications
 * @access  Protected (Seeker Only)
 */
export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ seekerId: req.user.id })
      .populate('jobId', 'title companyName companyLogo location jobType salary status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Get My Applications Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching your applications.'
    });
  }
};

/**
 * @desc    চাকরিদাতা একটি নির্দিষ্ট চাকরির আবেদনকারী প্রার্থীদের তালিকা দেখা
 * @route   GET /api/v1/applications/job/:jobId
 * @access  Protected (Only Job Owner Employer)
 */
export const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.'
      });
    }

    // ১. চাকরিটি খোঁজা এবং নিয়োগদাতা ভেরিফাই করা
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opening not found.'
      });
    }

    if (job.employerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only view applicants for your own job posts.'
      });
    }

    // ২. প্রপেলার ক্যান্ডিডেটদের লিস্ট
    const applicants = await Application.find({ jobId })
      .populate('seekerId', 'name email profile')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: applicants.length,
      jobTitle: job.title,
      data: applicants
    });
  } catch (error) {
    console.error('Get Job Applicants Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching applicants.'
    });
  }
};

/**
 * @desc    Serve an applicant resume PDF inline (for employer/seeker preview)
 * @route   GET /api/v1/applications/:applicationId/resume
 * @access  Protected (Job owner employer, applicant seeker, or admin)
 */
export const getApplicationResume = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID format.' });
    }

    const application = await Application.findById(applicationId).select(
      'seekerId employerId resumeUrl'
    );
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const isEmployerOwner = application.employerId.toString() === req.user.id;
    const isApplicant = application.seekerId.toString() === req.user.id;
    if (!isEmployerOwner && !isApplicant && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You cannot view this resume.'
      });
    }

    // External (non-Cloudinary) resume links are opened directly
    if (!application.resumeUrl.startsWith('https://res.cloudinary.com/')) {
      return res.redirect(application.resumeUrl);
    }

    // Cloudinary serves raw PDFs without extension as attachments, so proxy
    // the bytes with an inline PDF response the browser can preview
    const upstream = await fetch(application.resumeUrl);
    if (!upstream.ok) {
      return res.status(502).json({ success: false, message: 'Failed to fetch resume file.' });
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="resume-${applicationId}.pdf"`);
    res.setHeader('Content-Length', buffer.length);
    return res.send(buffer);
  } catch (error) {
    console.error('Get Resume Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while fetching resume.'
    });
  }
};

/**
 * @desc    চাকরিদাতা কোনো প্রার্থীর আবেদনের স্ট্যাটাস পরিবর্তন করা
 * @route   PATCH /api/v1/applications/:applicationId/status
 * @access  Protected (Only Job Owner Employer)
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format.'
      });
    }

    const validStatuses = ['pending', 'reviewing', 'shortlisted', 'rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Status must be one of: ${validStatuses.join(', ')}`
      });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application record not found.'
      });
    }

    // ভেরিফাই করা: যে পোস্ট করেছে শুধু সে-ই স্ট্যাটাস আপডেট করতে পারবে
    if (application.employerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You cannot update candidate status for other companies.'
      });
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[application.status] || validStatuses;
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from '${application.status}' to '${status}'.`
      });
    }

    application.status = status;
    await application.save();

    // Notify Seeker of status change (non-blocking)
    try {
      const relatedJob = await Job.findById(application.jobId).select('title companyName');
      await Notification.create({
        recipient: application.seekerId,
        type: 'status_updated',
        title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: `Your application for "${relatedJob?.title || 'a job'}" is now ${status}.`,
        relatedJob: application.jobId,
        relatedApplication: application._id
      });
    } catch (notifyErr) {
      console.error('Notification Error (updateStatus):', notifyErr.message);
    }

    res.status(200).json({
      success: true,
      message: `Candidate status updated to ${status}.`,
      data: application
    });
  } catch (error) {
    console.error('Update Application Status Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating application status.'
    });
  }
};

/**
 * @desc    Withdraw / delete own application
 * @route   DELETE /api/v1/applications/:applicationId
 * @access  Protected (Seeker Only)
 */
export const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID format.'
      });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application record not found.'
      });
    }

    if (application.seekerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only withdraw your own applications.'
      });
    }

    await application.deleteOne();

    await Job.findOneAndUpdate(
      { _id: application.jobId, applicationCount: { $gt: 0 } },
      { $inc: { applicationCount: -1 } }
    );

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully.'
    });
  } catch (error) {
    console.error('Withdraw Application Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while withdrawing application.'
    });
  }
};
