// middleware/dietaryValidation.js

const validDietaryTypes = [
    'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free',
    'halal', 'kosher', 'keto', 'paleo'
];

const validAllergens = [
    'dairy', 'eggs', 'fish', 'shellfish', 'tree nuts', 'peanuts',
    'wheat', 'soy', 'sesame', 'mustard', 'celery', 'lupin',
    'sulphites', 'molluscs', 'nuts'
];

const validHealthConditions = [
    'diabetes', 'hypertension', 'celiac-disease', 'lactose-intolerance',
    'heart-disease', 'kidney-disease'
];

// Validate dietary preferences data
const validateDietaryPreferences = (req, res, next) => {
    try {
        const { dietaryType, allergies, healthConditions } = req.body;
        
        // Validate dietary types
        if (dietaryType && Array.isArray(dietaryType)) {
            const invalidTypes = dietaryType.filter(type => !validDietaryTypes.includes(type));
            if (invalidTypes.length > 0) {
                return res.json({
                    success: false,
                    message: `Invalid dietary types: ${invalidTypes.join(', ')}`,
                    validOptions: validDietaryTypes
                });
            }
        }
        
        // Validate allergens (allow custom allergens but validate known ones)
        if (allergies && Array.isArray(allergies)) {
            // Just ensure they're strings and not empty
            const invalidAllergies = allergies.filter(allergy => 
                !allergy || typeof allergy !== 'string' || allergy.trim().length === 0
            );
            if (invalidAllergies.length > 0) {
                return res.json({
                    success: false,
                    message: "All allergies must be non-empty strings"
                });
            }
        }
        
        // Validate health conditions
        if (healthConditions && Array.isArray(healthConditions)) {
            const invalidConditions = healthConditions.filter(condition => 
                !validHealthConditions.includes(condition)
            );
            if (invalidConditions.length > 0) {
                return res.json({
                    success: false,
                    message: `Invalid health conditions: ${invalidConditions.join(', ')}`,
                    validOptions: validHealthConditions
                });
            }
        }
        
        next();
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Validation error" });
    }
};

// Validate food dietary data
const validateFoodDietaryData = (req, res, next) => {
    try {
        let { allergens, dietaryTags } = req.body;
        
        // Parse if they come as strings
        if (typeof allergens === 'string') {
            try {
                allergens = JSON.parse(allergens);
            } catch (e) {
                return res.json({ success: false, message: "Invalid allergens format" });
            }
        }
        
        if (typeof dietaryTags === 'string') {
            try {
                dietaryTags = JSON.parse(dietaryTags);
            } catch (e) {
                return res.json({ success: false, message: "Invalid dietary tags format" });
            }
        }
        
        // Validate allergens
        if (allergens && Array.isArray(allergens)) {
            const invalidAllergens = allergens.filter(allergen => !validAllergens.includes(allergen));
            if (invalidAllergens.length > 0) {
                return res.json({
                    success: false,
                    message: `Invalid allergens: ${invalidAllergens.join(', ')}`,
                    validOptions: validAllergens
                });
            }
        }
        
        // Validate dietary tags
        if (dietaryTags && Array.isArray(dietaryTags)) {
            const invalidTags = dietaryTags.filter(tag => !validDietaryTypes.includes(tag));
            if (invalidTags.length > 0) {
                return res.json({
                    success: false,
                    message: `Invalid dietary tags: ${invalidTags.join(', ')}`,
                    validOptions: validDietaryTypes
                });
            }
        }
        
        next();
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Food validation error" });
    }
};

// Get validation options (for frontend to display valid options)
const getValidationOptions = (req, res) => {
    res.json({
        success: true,
        options: {
            dietaryTypes: validDietaryTypes,
            allergens: validAllergens,
            healthConditions: validHealthConditions,
            spiceLevels: ['mild', 'medium', 'hot', 'very-hot', 'none']
        }
    });
};

export { 
    validateDietaryPreferences, 
    validateFoodDietaryData, 
    getValidationOptions,
    validDietaryTypes,
    validAllergens,
    validHealthConditions
};