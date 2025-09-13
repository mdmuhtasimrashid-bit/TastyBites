
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  location: { type: String, required: true },
  postedAt: { type: Date, default: Date.now },
  applications: [{
    name: String,
    email: String,
    resume: String, // URL or file path
    appliedAt: { type: Date, default: Date.now }
  }]
});

const Job = mongoose.model('Job', jobSchema);
export default Job;
