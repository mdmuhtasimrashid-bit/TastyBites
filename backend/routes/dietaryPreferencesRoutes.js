// routes/dietaryPreferencesRoutes.js

import express from "express";
import {
    getUserDietaryProfile,
    updateComprehensiveDietaryPreferences,
    getPersonalizedMealSuggestions,
    analyzeDietaryPattern,
    getAllergyEmergencyInfo,
    exportDietaryPreferences,
    importDietaryPreferences
} from "../controllers/dietaryPreferencesController.js";
import { 
    validateDietaryPreferences, 
    getValidationOptions 
} from "../middleware/dietaryValidation.js";
import authMiddleware from "../middleware/auth.js";

const dietaryPreferencesRouter = express.Router();

// All routes require authentication
dietaryPreferencesRouter.use(authMiddleware);

// Core dietary preferences
dietaryPreferencesRouter.get("/profile", getUserDietaryProfile);
dietaryPreferencesRouter.post("/update-comprehensive", 
    validateDietaryPreferences, 
    updateComprehensiveDietaryPreferences
);

// Meal and nutrition features
dietaryPreferencesRouter.post("/meal-suggestions", getPersonalizedMealSuggestions);
dietaryPreferencesRouter.post("/analyze-pattern", analyzeDietaryPattern);

// Safety and emergency features
dietaryPreferencesRouter.get("/emergency-info", getAllergyEmergencyInfo);

// Data management
dietaryPreferencesRouter.get("/export", exportDietaryPreferences);
dietaryPreferencesRouter.post("/import", importDietaryPreferences);

// Validation options for frontend
dietaryPreferencesRouter.get("/validation-options", getValidationOptions);

export default dietaryPreferencesRouter;