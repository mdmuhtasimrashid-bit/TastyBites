import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number, default: null },
  discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
  expiryDate: { type: Date, default: null }, // Date when item expires
  image: { type: String, required: false },
  category: { type: String, required: true },
  // Legacy field for backward compatibility
  dietaryPreference: { type: String, required: false, default: "None" },
  // Enhanced dietary information
  allergens: {
    type: [String],
    default: [],
    enum: [
      'dairy', 'eggs', 'fish', 'shellfish', 'tree nuts', 'peanuts',
      'wheat', 'soy', 'sesame', 'mustard', 'celery', 'lupin',
      'sulphites', 'molluscs', 'nuts'
    ]
  },
  dietaryTags: {
    type: [String],
    default: [],
    enum: [
      'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free',
      'halal', 'kosher', 'keto', 'paleo', 'low-carb', 'high-protein',
      'low-sodium', 'sugar-free', 'organic'
    ]
  },
  // Nutritional information
  nutritionalInfo: {
    calories: { type: Number, default: null },
    protein: { type: Number, default: null }, // in grams
    carbs: { type: Number, default: null }, // in grams
    fat: { type: Number, default: null }, // in grams
    fiber: { type: Number, default: null }, // in grams
    sugar: { type: Number, default: null }, // in grams
    sodium: { type: Number, default: null }, // in mg
    servingSize: { type: String, default: "1 portion" }
  },
  // Additional metadata
  preparationTime: { type: Number, default: null }, // in minutes
  spiceLevel: {
    type: String,
    enum: ['mild', 'medium', 'hot', 'very-hot', 'none'],
    default: 'none'
  },
  // Availability
  isAvailable: { type: Boolean, default: true },
  isPopular: { type: Boolean, default: false },
  isNewItem: { type: Boolean, default: false },
  // Ratings and reviews
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  // Special dietary considerations
  healthBenefits: [String],
  warnings: [String], // e.g., "High in sodium", "Contains caffeine"
  // Ingredient information
  mainIngredients: [String],
  // New field: Associate with restaurant
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'restaurant', required: true },
}, {
  timestamps: true,
  minimize: false
});

// Indexes for better query performance
foodSchema.index({ category: 1 });
foodSchema.index({ dietaryTags: 1 });
foodSchema.index({ allergens: 1 });
foodSchema.index({ isAvailable: 1 });
foodSchema.index({ rating: -1 });
foodSchema.index({ name: 'text', description: 'text' }); // Text search
foodSchema.index({ restaurantId: 1 }); // New index for restaurant filtering

// Static method to check food compatibility with user preferences
foodSchema.statics.checkCompatibility = function(foodItem, userPreferences) {
  const warnings = [];
  let compatible = true;

  // Check allergens
  if (foodItem.allergens && userPreferences.allergies) {
    const allergyConflicts = foodItem.allergens.filter(allergen =>
      userPreferences.allergies.some(userAllergy =>
        userAllergy.toLowerCase().includes(allergen.toLowerCase()) ||
        allergen.toLowerCase().includes(userAllergy.toLowerCase())
      )
    );
    if (allergyConflicts.length > 0) {
      warnings.push({
        type: 'allergy',
        severity: 'high',
        message: `Contains: ${allergyConflicts.join(', ')}`,
        allergens: allergyConflicts
      });
      compatible = false;
    }
  }

  // Check dietary compatibility
  if (foodItem.dietaryTags && userPreferences.dietaryType) {
    const incompatibleTypes = userPreferences.dietaryType.filter(userPref =>
      !foodItem.dietaryTags.includes(userPref)
    );
    if (incompatibleTypes.length > 0) {
      warnings.push({
        type: 'dietary',
        severity: 'medium',
        message: `Not suitable for: ${incompatibleTypes.join(', ')}`,
        incompatibleTypes: incompatibleTypes
      });
    }
  }

  return { compatible, warnings };
};

// Instance method to get allergen-free alternatives
foodSchema.methods.getAllergenFreeAlternatives = async function(userAllergies) {
  const sameCategoryItems = await this.constructor.find({
    category: this.category,
    _id: { $ne: this._id },
    isAvailable: true,
    allergens: { $nin: userAllergies }
  }).limit(3);
  return sameCategoryItems;
};

const foodModel = mongoose.model("food", foodSchema);
export default foodModel;
