import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

// Create token
const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET);
};

// Register user
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        // Check if user already exists
        const exists = await userModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "User already exists" });
        }

        // Validate email format and password strength
        if (!validator.isEmail(email)) {
            return res.json({
                success: false,
                message: "Please enter valid email",
            });
        }
        if (password.length < 8) {
            return res.json({
                success: false,
                message: "Please enter strong password",
            });
        }

        // Hash user password
        const salt = await bcrypt.genSalt(Number(process.env.SALT));
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name: name,
            email: email,
            password: hashedPassword,
        });

        const user = await newUser.save();
        const role = user.role;
        const token = createToken(user._id);
        res.json({ success: true, token, role });
    } catch (error) {
        // error logged for debugging
        res.json({ success: false, message: "Error" });
    }
};

// Login user
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User Doesn't exist" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: "Invalid Credentials" });
        }
        const role = user.role;
        const token = createToken(user._id);
        res.json({ success: true, token, role });
    } catch (error) {
        // error logged for debugging
        res.json({ success: false, message: "Error" });
    }
};

// Get user profile
const getUserProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await userModel.findById(userId).select("-password");
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        res.json({
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone || "",
                address: user.address || "",
                city: user.city || "",
                state: user.state || "",
                zipCode: user.zipCode || "",
            },
        });
    } catch (error) {
        res.json({ success: false, message: "Error fetching profile" });
    }
};

// Update user profile
const updateUserProfile = async (req, res) => {
    try {
        const userId = req.body.userId;
        const { name, email, phone, address, city, state, zipCode } = req.body;

        // Validate email if it's being updated
        if (email && !validator.isEmail(email)) {
            return res.json({
                success: false,
                message: "Please enter valid email",
            });
        }

        // Check if email is already taken by another user
        if (email) {
            const existingUser = await userModel.findOne({
                email,
                _id: { $ne: userId },
            });
            if (existingUser) {
                return res.json({
                    success: false,
                    message: "Email already exists",
                });
            }
        }

        const updateData = {
            name: name || undefined,
            email: email || undefined,
            phone: phone || "",
            address: address || "",
            city: city || "",
            state: state || "",
            zipCode: zipCode || "",
        };

        // Remove undefined values
        Object.keys(updateData).forEach((key) => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });

        const updatedUser = await userModel
            .findByIdAndUpdate(userId, updateData, { new: true })
            .select("-password");

        if (!updatedUser) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            message: "Profile updated successfully",
            user: {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone || "",
                address: updatedUser.address || "",
                city: updatedUser.city || "",
                state: updatedUser.state || "",
                zipCode: updatedUser.zipCode || "",
            },
        });
    } catch (error) {
        // error logged for debugging
        res.json({ success: false, message: "Error updating profile" });
    }
};

// Get user dietary preferences
const getUserDietaryPreferences = async (req, res) => {
    try {
        const userId = req.body.userId;
        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences healthConditions preferenceSettings");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Return preferences with default values if not set
        const preferences = {
            dietaryType: user.dietaryPreferences?.dietaryType || [],
            allergies: user.dietaryPreferences?.allergies || [],
            customAllergy: user.dietaryPreferences?.customAllergy || "",
            healthConditions: user.healthConditions || [],
            preferenceSettings: user.preferenceSettings || {
                showAllergyWarnings: true,
                strictFiltering: false,
                nutritionalInfo: true,
            },
        };

        res.json({
            success: true,
            preferences: preferences,
        });
    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: "Error fetching dietary preferences",
        });
    }
};

// Update user dietary preferences
const updateUserDietaryPreferences = async (req, res) => {
    try {
        const userId = req.body.userId;
        const {
            dietaryType,
            allergies,
            customAllergy,
            healthConditions,
            preferenceSettings,
        } = req.body;

        // Validate dietary types
        const validDietaryTypes = [
            "vegetarian",
            "vegan",
            "gluten-free",
            "dairy-free",
            "nut-free",
            "halal",
            "kosher",
            "keto",
            "paleo",
        ];

        if (
            dietaryType &&
            dietaryType.some((type) => !validDietaryTypes.includes(type))
        ) {
            return res.json({
                success: false,
                message: "Invalid dietary type provided",
            });
        }

        // Validate health conditions
        const validHealthConditions = [
            "diabetes",
            "hypertension",
            "celiac-disease",
            "lactose-intolerance",
            "heart-disease",
            "kidney-disease",
        ];

        if (
            healthConditions &&
            healthConditions.some(
                (condition) => !validHealthConditions.includes(condition)
            )
        ) {
            return res.json({
                success: false,
                message: "Invalid health condition provided",
            });
        }

        // Sanitize allergies (remove empty strings and duplicates)
        let cleanAllergies = [];
        if (allergies && Array.isArray(allergies)) {
            cleanAllergies = [
                ...new Set(
                    allergies
                        .filter(
                            (allergy) =>
                                allergy &&
                                typeof allergy === "string" &&
                                allergy.trim().length > 0
                        )
                        .map((allergy) => allergy.trim())
                ),
            ];
        }

        const updateData = {
            dietaryPreferences: {
                dietaryType: dietaryType || [],
                allergies: cleanAllergies,
                customAllergy: customAllergy || "",
            },
        };

        // Add health conditions if provided
        if (healthConditions !== undefined) {
            updateData.healthConditions = healthConditions;
        }

        // Add preference settings if provided
        if (preferenceSettings) {
            updateData.preferenceSettings = {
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
            .findByIdAndUpdate(userId, updateData, {
                new: true,
                runValidators: true,
            })
            .select("dietaryPreferences healthConditions preferenceSettings");

        if (!updatedUser) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            message: "Dietary preferences updated successfully",
            preferences: updatedUser.dietaryPreferences,
            healthConditions: updatedUser.healthConditions,
            preferenceSettings: updatedUser.preferenceSettings,
        });
    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: "Error updating dietary preferences",
        });
    }
};

// Get filtered food recommendations based on user preferences
const getFoodRecommendations = async (req, res) => {
    try {
        const userId = req.body.userId;
        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences healthConditions");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Recommendation logic can be implemented here if needed

        const recommendations = {
            dietaryPreferences: user.dietaryPreferences,
            healthConditions: user.healthConditions,
            message:
                "Recommendations will be generated based on your preferences",
        };

        res.json({
            success: true,
            recommendations: recommendations,
        });
    } catch (error) {
        // error logged for debugging
        res.json({
            success: false,
            message: "Error generating recommendations",
        });
    }
};

// Delete user dietary preferences (reset to defaults)
const resetDietaryPreferences = async (req, res) => {
    try {
        const userId = req.body.userId;

        const updateData = {
            dietaryPreferences: {
                dietaryType: [],
                allergies: [],
                customAllergy: "",
            },
            healthConditions: [],
            preferenceSettings: {
                showAllergyWarnings: true,
                strictFiltering: false,
                nutritionalInfo: true,
            },
        };

        const updatedUser = await userModel
            .findByIdAndUpdate(userId, updateData, { new: true })
            .select("dietaryPreferences healthConditions preferenceSettings");

        if (!updatedUser) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            message: "Dietary preferences reset successfully",
            preferences: updatedUser.dietaryPreferences,
        });
    } catch (error) {
        // error logged for debugging
        res.json({
            success: false,
            message: "Error resetting dietary preferences",
        });
    }
};

// Validate dietary compatibility for a food item
const checkFoodCompatibility = async (req, res) => {
    try {
        const userId = req.body.userId;
        const { foodId, allergens, dietaryTags } = req.body;

        const user = await userModel
            .findById(userId)
            .select("dietaryPreferences");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const userPrefs = user.dietaryPreferences;
        let warnings = [];
        let compatible = true;

        // Check for allergy conflicts
        if (allergens && userPrefs.allergies) {
            const allergyConflicts = allergens.filter((allergen) =>
                userPrefs.allergies.some(
                    (userAllergy) =>
                        userAllergy
                            .toLowerCase()
                            .includes(allergen.toLowerCase()) ||
                        allergen
                            .toLowerCase()
                            .includes(userAllergy.toLowerCase())
                )
            );

            if (allergyConflicts.length > 0) {
                warnings.push({
                    type: "allergy",
                    severity: "high",
                    message: `Contains allergens: ${allergyConflicts.join(
                        ", "
                    )}`,
                    allergens: allergyConflicts,
                });
                compatible = false;
            }
        }

        // Check dietary type compatibility
        if (dietaryTags && userPrefs.dietaryType.length > 0) {
            const incompatibleTypes = userPrefs.dietaryType.filter(
                (userPref) => !dietaryTags.includes(userPref)
            );

            if (incompatibleTypes.length > 0) {
                warnings.push({
                    type: "dietary",
                    severity: "medium",
                    message: `Not suitable for: ${incompatibleTypes.join(
                        ", "
                    )}`,
                    incompatibleTypes: incompatibleTypes,
                });
            }
        }

        res.json({
            success: true,
            compatible: compatible,
            warnings: warnings,
            userPreferences: userPrefs,
        });
    } catch (error) {
        // error logged for debugging
        res.json({
            success: false,
            message: "Error checking food compatibility",
        });
    }
};

export {
    loginUser,
    registerUser,
    getUserProfile,
    updateUserProfile,
    getUserDietaryPreferences,
    updateUserDietaryPreferences,
    getFoodRecommendations,
    resetDietaryPreferences,
    checkFoodCompatibility,
};
