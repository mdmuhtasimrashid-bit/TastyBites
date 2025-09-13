import mongoose from 'mongoose';

const charitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  contactEmail: String,
  contactPhone: String,
  address: String,
  partnered: { type: Boolean, default: true }
});

export default mongoose.model('Charity', charitySchema);
