import React, { useEffect, useState } from 'react';
import './JobsPage.css';

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', resume: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/jobs')
      .then(res => res.json())
      .then(data => setJobs(data));
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    const res = await fetch(`/api/jobs/${selectedJob._id}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    setForm({ name: '', email: '', resume: '' });
    setSelectedJob(null);
  };

  return (
    <div className="jobs-container">
      <h2 className="jobs-title">Restaurant Job Openings</h2>
      <ul className="job-list">
        {jobs.map(job => (
          <li key={job._id} className="job-item">
            <span className="job-title">{job.title}</span>
            <span className="job-location">{job.restaurant?.name || job.location}</span>
            <span className="job-description">{job.description}</span>
            <button className="apply-btn" onClick={() => setSelectedJob(job)}>Apply</button>
          </li>
        ))}
      </ul>
      {selectedJob && (
        <form className="job-form" onSubmit={handleApply}>
          <h3>Apply for: {selectedJob.title}</h3>
          <input type="text" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input type="text" placeholder="Resume Link" value={form.resume} onChange={e => setForm({ ...form, resume: e.target.value })} required />
          <button type="submit">Submit Application</button>
          <button type="button" onClick={() => setSelectedJob(null)}>Cancel</button>
        </form>
      )}
      {message && <p className="job-message">{message}</p>}
    </div>
  );
};

export default JobsPage;
