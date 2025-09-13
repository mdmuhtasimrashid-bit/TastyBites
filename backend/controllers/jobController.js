
import Job from "../models/jobModel.js";

const createJob = async (req, res) => {
  try {
    const job = new Job(req.body);
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getJobs = async (req, res) => {
  try {
  const jobs = await Job.find();
    res.json(jobs);
  } catch (err) {
    console.error("Error in getJobs:", err);
    res.status(500).json({ error: err.message });
  }
};

const applyJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const application = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    job.applications.push(application);
    await job.save();
    res.json({ message: "Application submitted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export default { createJob, getJobs, applyJob };
