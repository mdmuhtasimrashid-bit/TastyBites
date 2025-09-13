import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "user" },
    cartData: { type: Object, default: {} },
    wishlistData: { type: Object, default: {} },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    zipCode: { type: String, default: "" },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'restaurant', required: false }, // Added field for restaurant association
    // Dietary Preferences
    dietaryPreferences: {
      dietaryType: {
        type: [String],
        default: [],
        enum: [
          'vegetarian', 
          'vegan', 
          'gluten-free', 
          'dairy-free', 
          'nut-free', 
          'halal', 
          'kosher', 
          'keto', 
          'paleo'
        ]
      },
      allergies: {
        type: [String],
        default: []
      },
      customAllergy: {
        type: String,
        default: ""
      }
    },
    // Additional health-related fields
    healthConditions: {
      type: [String],
      default: [],
      enum: [
        'diabetes',
        'hypertension',
        'celiac-disease',
        'lactose-intolerance',
        'heart-disease',
        'kidney-disease'
      ]
    },
    // Preference settings
    preferenceSettings: {
      showAllergyWarnings: { type: Boolean, default: true },
      strictFiltering: { type: Boolean, default: false },
      nutritionalInfo: { type: Boolean, default: true }
    }
  },
  { 
    minimize: false,
    timestamps: true
  }
);


userSchema.index({ "dietaryPreferences.dietaryType": 1 });
userSchema.index({ "dietaryPreferences.allergies": 1 });

const userModel = mongoose.model.user || mongoose.model("user", userSchema);
export default userModel;