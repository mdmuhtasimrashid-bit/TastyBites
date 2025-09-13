// Common dietary type configurations
export const dietaryTypeConfigs = {
    vegetarian: {
        name: 'Vegetarian',
        description: 'No meat or fish',
        excludedIngredients: ['meat', 'fish', 'poultry', 'seafood'],
        allowedTags: ['vegetarian', 'vegan']
    },
    vegan: {
        name: 'Vegan',
        description: 'No animal products',
        excludedIngredients: ['meat', 'fish', 'dairy', 'eggs', 'honey'],
        allowedTags: ['vegan'],
        automaticAllergens: ['dairy', 'eggs']
    },
    'gluten-free': {
        name: 'Gluten-Free',
        description: 'No gluten-containing ingredients',
        excludedIngredients: ['wheat', 'barley', 'rye', 'oats'],
        allowedTags: ['gluten-free'],
        automaticAllergens: ['wheat']
    },
    'dairy-free': {
        name: 'Dairy-Free',
        description: 'No dairy products',
        excludedIngredients: ['milk', 'cheese', 'butter', 'cream', 'yogurt'],
        allowedTags: ['dairy-free', 'vegan'],
        automaticAllergens: ['dairy']
    },
    'nut-free': {
        name: 'Nut-Free',
        description: 'No nuts or nut products',
        excludedIngredients: ['nuts', 'peanuts', 'almonds', 'cashews'],
        allowedTags: ['nut-free'],
        automaticAllergens: ['nuts', 'peanuts', 'tree nuts']
    },
    halal: {
        name: 'Halal',
        description: 'Islamic dietary requirements',
        excludedIngredients: ['pork', 'alcohol'],
        allowedTags: ['halal']
    },
    kosher: {
        name: 'Kosher',
        description: 'Jewish dietary requirements',
        excludedIngredients: ['pork', 'shellfish'],
        allowedTags: ['kosher']
    },
    keto: {
        name: 'Keto',
        description: 'Low-carb, high-fat diet',
        maxCarbs: 20, // grams per serving
        allowedTags: ['keto', 'low-carb']
    },
    paleo: {
        name: 'Paleo',
        description: 'Whole foods, no processed',
        excludedIngredients: ['grains', 'legumes', 'dairy', 'processed-sugar'],
        allowedTags: ['paleo']
    }
};

// Common allergen mappings
export const allergenMappings = {
    dairy: ['milk', 'cheese', 'butter', 'cream', 'yogurt', 'lactose'],
    eggs: ['egg', 'albumin', 'mayonnaise'],
    nuts: ['almond', 'cashew', 'walnut', 'pecan', 'hazelnut'],
    peanuts: ['peanut', 'groundnut'],
    wheat: ['flour', 'bread', 'pasta', 'gluten'],
    soy: ['soybean', 'tofu', 'soy sauce', 'edamame'],
    fish: ['salmon', 'tuna', 'cod', 'fish sauce'],
    shellfish: ['shrimp', 'crab', 'lobster', 'oyster', 'clam']
};

// Dietary compatibility checker
export const checkDietaryCompatibility = (foodItem, userPreferences) => {
    const warnings = [];
    let compatible = true;
    let severity = 'none';

    // Check for allergen conflicts
    if (foodItem.allergens && userPreferences.allergies) {
        const allergyMatches = foodItem.allergens.filter(allergen =>
            userPreferences.allergies.some(userAllergy =>
                isAllergenMatch(allergen, userAllergy)
            )
        );

        if (allergyMatches.length > 0) {
            warnings.push({
                type: 'allergy',
                severity: 'critical',
                message: `ALLERGY ALERT: Contains ${allergyMatches.join(', ')}`,
                allergens: allergyMatches,
                action: 'AVOID'
            });
            compatible = false;
            severity = 'critical';
        }
    }

    // Check dietary type compatibility
    if (userPreferences.dietaryType && userPreferences.dietaryType.length > 0) {
        const incompatibleTypes = userPreferences.dietaryType.filter(userType => {
            if (!foodItem.dietaryTags || !foodItem.dietaryTags.includes(userType)) {
                return true;
            }
            return false;
        });

        if (incompatibleTypes.length > 0) {
            warnings.push({
                type: 'dietary',
                severity: severity === 'critical' ? 'critical' : 'moderate',
                message: `Not suitable for: ${incompatibleTypes.join(', ')}`,
                incompatibleTypes: incompatibleTypes,
                action: 'CAUTION'
            });
            
            if (severity !== 'critical') {
                severity = 'moderate';
            }
        }
    }

    // Check health condition conflicts
    if (userPreferences.healthConditions) {
        const healthWarnings = checkHealthConditionConflicts(foodItem, userPreferences.healthConditions);
        warnings.push(...healthWarnings);
        
        if (healthWarnings.some(w => w.severity === 'high')) {
            compatible = false;
            severity = severity === 'critical' ? 'critical' : 'high';
        }
    }

    return {
        compatible,
        severity,
        warnings,
        recommendations: generateRecommendations(foodItem, userPreferences)
    };
};

// Check if allergen matches user's allergy
const isAllergenMatch = (foodAllergen, userAllergy) => {
    const foodAllergenLower = foodAllergen.toLowerCase();
    const userAllergyLower = userAllergy.toLowerCase();
    
    // Direct match
    if (foodAllergenLower === userAllergyLower) return true;
    
    // Check if either contains the other
    if (foodAllergenLower.includes(userAllergyLower) || userAllergyLower.includes(foodAllergenLower)) {
        return true;
    }
    
    // Check allergen mappings
    for (const [category, variants] of Object.entries(allergenMappings)) {
        if ((category === foodAllergenLower || variants.includes(foodAllergenLower)) &&
            (category === userAllergyLower || variants.includes(userAllergyLower))) {
            return true;
        }
    }
    
    return false;
};

// Check health condition conflicts
const checkHealthConditionConflicts = (foodItem, healthConditions) => {
    const warnings = [];
    
    healthConditions.forEach(condition => {
        switch (condition) {
            case 'diabetes':
                if (foodItem.nutritionalInfo?.sugar > 15) { // High sugar
                    warnings.push({
                        type: 'health',
                        severity: 'high',
                        message: 'High sugar content - monitor blood glucose',
                        condition: 'diabetes',
                        action: 'MONITOR'
                    });
                }
                break;
                
            case 'hypertension':
                if (foodItem.nutritionalInfo?.sodium > 600) { // High sodium
                    warnings.push({
                        type: 'health',
                        severity: 'high',
                        message: 'High sodium content - may affect blood pressure',
                        condition: 'hypertension',
                        action: 'LIMIT'
                    });
                }
                break;
                
            case 'heart-disease':
                if (foodItem.nutritionalInfo?.fat > 20) { // High fat
                    warnings.push({
                        type: 'health',
                        severity: 'moderate',
                        message: 'High fat content - consider portion size',
                        condition: 'heart-disease',
                        action: 'MODERATE'
                    });
                }
                break;
                
            case 'kidney-disease':
                if (foodItem.nutritionalInfo?.sodium > 400 || 
                    foodItem.nutritionalInfo?.protein > 25) {
                    warnings.push({
                        type: 'health',
                        severity: 'high',
                        message: 'High sodium/protein - consult healthcare provider',
                        condition: 'kidney-disease',
                        action: 'CONSULT'
                    });
                }
                break;
        }
    });
    
    return warnings;
};

// Generate recommendations based on preferences
const generateRecommendations = (foodItem, userPreferences) => {
    const recommendations = [];
    
    // Suggest alternatives if there are conflicts
    if (userPreferences.allergies && foodItem.allergens) {
        const hasAllergies = foodItem.allergens.some(allergen =>
            userPreferences.allergies.some(userAllergy => isAllergenMatch(allergen, userAllergy))
        );
        
        if (hasAllergies) {
            recommendations.push({
                type: 'alternative',
                message: 'Consider browsing allergen-free alternatives in the same category',
                action: 'BROWSE_ALTERNATIVES'
            });
        }
    }
    
    // Nutritional recommendations
    if (userPreferences.healthConditions?.includes('diabetes') && 
        foodItem.nutritionalInfo?.fiber > 5) {
        recommendations.push({
            type: 'nutrition',
            message: 'High fiber content may help with blood sugar control',
            action: 'POSITIVE'
        });
    }
    
    if (userPreferences.dietaryType?.includes('keto') && 
        foodItem.nutritionalInfo?.carbs < 10) {
        recommendations.push({
            type: 'nutrition',
            message: 'Low carb content - fits keto guidelines',
            action: 'POSITIVE'
        });
    }
    
    return recommendations;
};

// Filter food list based on comprehensive preferences
export const filterFoodsByPreferences = async (foodList, userPreferences) => {
    if (!userPreferences || !Array.isArray(foodList)) {
        return foodList;
    }
    
    return foodList.filter(food => {
        const compatibility = checkDietaryCompatibility(food, userPreferences);
        
        // If strict filtering is enabled, only show compatible items
        if (userPreferences.preferenceSettings?.strictFiltering) {
            return compatibility.compatible;
        }
        
        // Otherwise, show all but mark incompatible ones
        return true;
    }).map(food => ({
        ...food,
        compatibility: checkDietaryCompatibility(food, userPreferences)
    }));
};

// Get dietary preference suggestions based on user behavior
export const suggestDietaryPreferences = (orderHistory) => {
    const suggestions = {
        dietaryTypes: [],
        reasons: []
    };
    
    if (!orderHistory || orderHistory.length === 0) {
        return suggestions;
    }
    
    // Analyze order patterns
    const vegetarianOrders = orderHistory.filter(order => 
        order.items.every(item => 
            item.dietaryTags && item.dietaryTags.includes('vegetarian')
        )
    );
    
    if (vegetarianOrders.length > orderHistory.length * 0.8) {
        suggestions.dietaryTypes.push('vegetarian');
        suggestions.reasons.push('Most of your orders contain vegetarian items');
    }
    
    const glutenFreeOrders = orderHistory.filter(order =>
        order.items.some(item => 
            item.dietaryTags && item.dietaryTags.includes('gluten-free')
        )
    );
    
    if (glutenFreeOrders.length > orderHistory.length * 0.5) {
        suggestions.dietaryTypes.push('gluten-free');
        suggestions.reasons.push('You frequently choose gluten-free options');
    }
    
    return suggestions;
};

export {
    checkDietaryCompatibility,
    isAllergenMatch,
    checkHealthConditionConflicts,
    generateRecommendations
};