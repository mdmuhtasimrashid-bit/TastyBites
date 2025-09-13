// controllers/dietaryPreferencesController.js

import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";

// Get comprehensive dietary preferences for a user
const getUserDietaryProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences healthConditions preferenceSettings");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Get user's order history to suggest preferences
        // This would connect to order model in a real implementation
        const orderHistory = []; // Placeholder

        // Generate insights based on current preferences
        const insights = await generateDietaryInsights(user);

        res.json({
            success: true,
            profile: {
                dietaryPreferences: user.dietaryPreferences || {
                    dietaryType: [],
                    allergies: [],
                    customAllergy: "",
                },
                healthConditions: user.healthConditions || [],
                preferenceSettings: user.preferenceSettings || {
                    showAllergyWarnings: true,
                    strictFiltering: false,
                    nutritionalInfo: true,
                },
                insights: insights,
                orderHistory: orderHistory,
            },
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error fetching dietary profile" });
    }
};

// Generate insights based on user's dietary preferences
const generateDietaryInsights = async (user) => {
    try {
        const prefs = user.dietaryPreferences || {};
        const insights = {
            compatibleFoodCount: 0,
            suggestedCategories: [],
            nutritionalRecommendations: [],
            allergenRiskItems: 0,
        };

        // Count compatible foods
        let filter = { isAvailable: true };

        if (prefs.dietaryType && prefs.dietaryType.length > 0) {
            filter.dietaryTags = { $in: prefs.dietaryType };
        }

        if (prefs.allergies && prefs.allergies.length > 0) {
            filter.allergens = { $nin: prefs.allergies };
        }

        insights.compatibleFoodCount = await foodModel.countDocuments(filter);

        // Get category distribution for compatible foods
        const categoryStats = await foodModel.aggregate([
            { $match: filter },
            { $group: { _id: "$category", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 },
        ]);

        insights.suggestedCategories = categoryStats.map((cat) => ({
            name: cat._id,
            count: cat.count,
        }));

        // Count potential allergy risk items
        if (prefs.allergies && prefs.allergies.length > 0) {
            insights.allergenRiskItems = await foodModel.countDocuments({
                isAvailable: true,
                allergens: { $in: prefs.allergies },
            });
        }

        // Generate nutritional recommendations based on dietary type
        if (prefs.dietaryType && prefs.dietaryType.includes("vegan")) {
            insights.nutritionalRecommendations.push(
                "Ensure adequate B12 and iron intake"
            );
        }
        if (prefs.dietaryType && prefs.dietaryType.includes("keto")) {
            insights.nutritionalRecommendations.push(
                "Focus on high-fat, low-carb options"
            );
        }
        if (prefs.dietaryType && prefs.dietaryType.includes("gluten-free")) {
            insights.nutritionalRecommendations.push(
                "Check for gluten-free certification"
            );
        }

        return insights;
    } catch (error) {
        console.log("Error generating insights:", error);
        return {
            compatibleFoodCount: 0,
            suggestedCategories: [],
            nutritionalRecommendations: [],
            allergenRiskItems: 0,
        };
    }
};

// Update comprehensive dietary preferences
const updateComprehensiveDietaryPreferences = async (req, res) => {
    try {
        let userId = req.user.id;

        // Fallback to body userId if JWT doesn't have it
        if (!userId && req.body.userId) {
            userId = req.body.userId;
        }

        if (!userId) {
            return res.json({
                success: false,
                message: "User ID not found in token or request",
            });
        }
        const {
            dietaryType,
            allergies,
            customAllergy,
            healthConditions,
            preferenceSettings,
            emergencyContact,
            severityLevels,
        } = req.body;

        // Sanitize and validate data
        const cleanData = {
            dietaryPreferences: {
                dietaryType: Array.isArray(dietaryType) ? dietaryType : [],
                allergies: Array.isArray(allergies)
                    ? [
                          ...new Set(
                              allergies.filter(
                                  (a) =>
                                      a &&
                                      typeof a === "string" &&
                                      a.trim().length > 0
                              )
                          ),
                      ]
                    : [],
                customAllergy: customAllergy || "",
            },
        };

        if (healthConditions && Array.isArray(healthConditions)) {
            cleanData.healthConditions = healthConditions;
        }

        if (preferenceSettings && typeof preferenceSettings === "object") {
            cleanData.preferenceSettings = {
                showAllergyWarnings:
                    preferenceSettings.showAllergyWarnings !== undefined
                        ? preferenceSettings.showAllergyWarnings
                        : true,
                strictFiltering:
                    preferenceSettings.strictFiltering !== undefined
                        ? preferenceSettings.strictFiltering
                        : false,
                nutritionalInfo:
                    preferenceSettings.nutritionalInfo !== undefined
                        ? preferenceSettings.nutritionalInfo
                        : true,
            };
        }

        const updatedUser = await userModel
            .findByIdAndUpdate(userId, cleanData, {
                new: true,
                runValidators: true,
            })
            .select("dietaryPreferences healthConditions preferenceSettings");

        if (!updatedUser) {
            return res.json({
                success: false,
                message: "User not found during update",
            });
        }

        // Generate new insights after update
        const insights = await generateDietaryInsights(updatedUser);

        res.json({
            success: true,
            message: "Dietary preferences updated successfully",
            preferences: updatedUser.dietaryPreferences,
            healthConditions: updatedUser.healthConditions,
            preferenceSettings: updatedUser.preferenceSettings,
            insights: insights,
        });
    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: "Error updating comprehensive preferences",
        });
    }
};

// Get personalized meal suggestions
const getPersonalizedMealSuggestions = async (req, res) => {
    try {
        const userId = req.body.userId;
        const { mealType, timeOfDay, calorieTarget } = req.body;

        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences healthConditions");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        let filter = { isAvailable: true };

        // Apply dietary filters
        if (user.dietaryPreferences?.dietaryType?.length > 0) {
            filter.dietaryTags = { $in: user.dietaryPreferences.dietaryType };
        }

        // Exclude allergens
        if (user.dietaryPreferences?.allergies?.length > 0) {
            filter.allergens = { $nin: user.dietaryPreferences.allergies };
        }

        // Apply calorie filter if target provided
        if (calorieTarget) {
            const range = calorieTarget * 0.2; // 20% range
            filter["nutritionalInfo.calories"] = {
                $gte: calorieTarget - range,
                $lte: calorieTarget + range,
            };
        }

        // Category suggestions based on meal type
        let categoryPreferences = [];
        switch (mealType) {
            case "breakfast":
                categoryPreferences = ["Cake", "Deserts"];
                break;
            case "lunch":
                categoryPreferences = ["Salad", "Sandwich", "Pasta"];
                break;
            case "dinner":
                categoryPreferences = ["Pure Veg", "Pasta", "Noodles"];
                break;
            case "snack":
                categoryPreferences = ["Rolls", "Deserts"];
                break;
            default:
                categoryPreferences = [];
        }

        if (categoryPreferences.length > 0) {
            filter.category = { $in: categoryPreferences };
        }

        const suggestions = await foodModel
            .find(filter)
            .sort({ rating: -1, isPopular: -1 })
            .limit(10);

        res.json({
            success: true,
            suggestions: suggestions,
            mealType: mealType,
            count: suggestions.length,
            filters: filter,
        });
    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: "Error generating meal suggestions",
        });
    }
};

// Analyze user's dietary pattern and provide recommendations
const analyzeDietaryPattern = async (req, res) => {
    try {
        const userId = req.body.userId;
        const { orderHistory } = req.body; // This would come from order data

        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences healthConditions");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Analyze patterns (simplified analysis)
        const analysis = {
            preferredCategories: [],
            averageOrderValue: 0,
            healthScore: 0,
            recommendations: [],
            warnings: [],
        };

        // Basic recommendations based on preferences
        if (user.dietaryPreferences?.dietaryType?.includes("vegan")) {
            analysis.recommendations.push(
                "Great choice on vegan options! Consider iron-rich foods."
            );
        }

        if (user.dietaryPreferences?.allergies?.length > 0) {
            analysis.recommendations.push(
                "Always double-check ingredient lists for your allergens."
            );
        }

        if (user.healthConditions?.includes("diabetes")) {
            analysis.recommendations.push(
                "Look for sugar-free and low-carb options."
            );
        }

        if (user.healthConditions?.includes("hypertension")) {
            analysis.recommendations.push(
                "Choose low-sodium alternatives when available."
            );
        }

        res.json({
            success: true,
            analysis: analysis,
            userPreferences: user.dietaryPreferences,
            healthConditions: user.healthConditions,
        });
    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: "Error analyzing dietary pattern",
        });
    }
};

// Get emergency allergy information
const getAllergyEmergencyInfo = async (req, res) => {
    try {
        const userId = req.body.userId;
        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences name email phone");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        if (!user.dietaryPreferences?.allergies?.length) {
            return res.json({
                success: true,
                message: "No allergies registered",
                hasAllergies: false,
            });
        }

        const emergencyInfo = {
            userName: user.name,
            userContact: user.email,
            userPhone: user.phone,
            allergies: user.dietaryPreferences.allergies,
            emergencyActions: [
                "Stop eating immediately if allergic reaction symptoms appear",
                "Contact emergency services if severe reaction occurs",
                "Have emergency medication (EpiPen) ready if prescribed",
                "Inform restaurant staff about allergies before ordering",
            ],
            commonSymptoms: [
                "Hives or skin rash",
                "Swelling of face, lips, or throat",
                "Difficulty breathing",
                "Nausea or vomiting",
                "Rapid pulse",
            ],
        };

        res.json({
            success: true,
            emergencyInfo: emergencyInfo,
            hasAllergies: true,
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error fetching emergency info" });
    }
};

// Export a dietary preferences summary for external use
const exportDietaryPreferences = async (req, res) => {
    try {
        const userId = req.body.userId;
        const user = await userModel
            .findById(userId)
            .select("name email dietaryPreferences healthConditions");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const exportData = {
            userName: user.name,
            userEmail: user.email,
            exportDate: new Date().toISOString(),
            dietaryPreferences: user.dietaryPreferences || {},
            healthConditions: user.healthConditions || [],
            formattedSummary: generateFormattedSummary(user),
        };

        res.json({
            success: true,
            exportData: exportData,
            message: "Dietary preferences exported successfully",
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error exporting preferences" });
    }
};

// Helper function to generate formatted summary
const generateFormattedSummary = (user) => {
    const prefs = user.dietaryPreferences || {};
    let summary = `Dietary Profile for ${user.name}\n\n`;

    if (prefs.dietaryType?.length > 0) {
        summary += `Dietary Types: ${prefs.dietaryType.join(", ")}\n`;
    }

    if (prefs.allergies?.length > 0) {
        summary += `Allergies: ${prefs.allergies.join(", ")}\n`;
    }

    if (user.healthConditions?.length > 0) {
        summary += `Health Conditions: ${user.healthConditions.join(", ")}\n`;
    }

    summary += `\nGenerated on: ${new Date().toLocaleDateString()}`;

    return summary;
};

// Import dietary preferences from external source
const importDietaryPreferences = async (req, res) => {
    try {
        const userId = req.body.userId;
        const { importData, source } = req.body;

        // Validate import data structure
        if (!importData || typeof importData !== "object") {
            return res.json({ success: false, message: "Invalid import data" });
        }

        // Process different import sources
        let processedData = {};

        switch (source) {
            case "myfitnesspal":
                processedData = procesMyFitnessPalData(importData);
                break;
            case "healthapp":
                processedData = processHealthAppData(importData);
                break;
            case "manual":
            default:
                processedData = importData;
        }

        // Merge with existing preferences
        const user = await userModel.findById(userId);
        const mergedPreferences = mergePreferences(
            user.dietaryPreferences,
            processedData
        );

        const updatedUser = await userModel
            .findByIdAndUpdate(
                userId,
                { dietaryPreferences: mergedPreferences },
                { new: true }
            )
            .select("dietaryPreferences");

        res.json({
            success: true,
            message: "Dietary preferences imported successfully",
            preferences: updatedUser.dietaryPreferences,
            source: source,
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error importing preferences" });
    }
};

// Helper functions for processing different data sources
const procesMyFitnessPalData = (data) => {
    // Process MyFitnessPal export format
    return {
        dietaryType: data.goals?.dietType ? [data.goals.dietType] : [],
        allergies: data.allergies || [],
        customAllergy: "",
    };
};

const processHealthAppData = (data) => {
    // Process health app data format
    return {
        dietaryType: data.dietaryRestrictions || [],
        allergies: data.allergens || [],
        customAllergy: "",
    };
};

const mergePreferences = (existing, imported) => {
    return {
        dietaryType: [
            ...new Set([
                ...(existing?.dietaryType || []),
                ...(imported.dietaryType || []),
            ]),
        ],
        allergies: [
            ...new Set([
                ...(existing?.allergies || []),
                ...(imported.allergies || []),
            ]),
        ],
        customAllergy: imported.customAllergy || existing?.customAllergy || "",
    };
};

export {
    getUserDietaryProfile,
    updateComprehensiveDietaryPreferences,
    getPersonalizedMealSuggestions,
    analyzeDietaryPattern,
    getAllergyEmergencyInfo,
    exportDietaryPreferences,
    importDietaryPreferences,
    generateDietaryInsights,
};
