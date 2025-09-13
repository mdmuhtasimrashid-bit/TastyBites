import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  phone: { type: String, required: true },
  image: { type: String, required: false }, // Optional logo/image
  rating: { type: Number, default: 0, min: 0, max: 5 },
  isOpen: { type: Boolean, default: true },
  deliveryTime: { type: Number, default: 30 }, // Estimated in minutes
  cuisines: { type: [String], default: [] }, // e.g., ['Italian', 'Vegan']
}, {
  timestamps: true
});

// Indexes for performance
restaurantSchema.index({ city: 1 });
restaurantSchema.index({ name: 'text' });

const restaurantModel = mongoose.model("restaurant", restaurantSchema);
export default restaurantModel;