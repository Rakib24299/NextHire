import express from 'express';
import {
  applyToJob,
  getMyApplications,
  getJobApplicants,
  getApplicationResume,
  updateApplicationStatus,
  withdrawApplication
} from '../controllers/applicationController.js';
import { protect, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ১. ক্যান্ডিডেট রুট: নির্দিষ্ট কোনো চাকরিতে আবেদন করা
router.post('/apply/:jobId', protect, authorizeRoles('seeker'), applyToJob);

// ২. ক্যান্ডিডেট রুট: নিজের সমস্ত আবেদনের তালিকা ও স্ট্যাটাস দেখা
router.get('/my-applications', protect, authorizeRoles('seeker'), getMyApplications);

// ৩. রিক্রুটার রুট: একটি নির্দিষ্ট চাকরির সব আবেদনকারীদের তালিকা দেখা
router.get('/job/:jobId', protect, authorizeRoles('employer', 'admin'), getJobApplicants);

// ৩.বি. আবেদনকারীর রিজুমে PDF প্রিভিউ (employer / applicant / admin)
router.get('/:applicationId/resume', protect, getApplicationResume);

// ৪. রিক্রুটার রুট: কোনো প্রার্থীর আবেদনের স্ট্যাটাস পরিবর্তন করা (Shortlisted/Rejected)
router.patch('/:applicationId/status', protect, authorizeRoles('employer', 'admin'), updateApplicationStatus);

// ৫. ক্যান্ডিডেট রুট: নিজের আবেদন প্রত্যাহার/ডিলিট করা
router.delete('/:applicationId', protect, authorizeRoles('seeker'), withdrawApplication);

export default router;
