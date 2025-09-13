import express from "express";
import jobController from "../controllers/jobController.js";

const router = express.Router();

// Create a job posting
router.post("/", jobController.createJob);
// Get all jobs
router.get("/", jobController.getJobs);
// Apply for a job
router.post("/:jobId/apply", jobController.applyJob);

export default router;
