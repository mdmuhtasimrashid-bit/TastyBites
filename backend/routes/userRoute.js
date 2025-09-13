import express from "express";
import { 
  loginUser, 
  registerUser, 
  getUserProfile, 
  updateUserProfile,
  getUserDietaryPreferences,
  updateUserDietaryPreferences,
  getFoodRecommendations,
  resetDietaryPreferences,
  checkFoodCompatibility
} from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";

const userRouter = express.Router();


userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/profile", authMiddleware, getUserProfile);
userRouter.post("/update-profile", authMiddleware, updateUserProfile);
userRouter.get("/dietary-preferences", authMiddleware, getUserDietaryPreferences);
userRouter.post("/update-dietary-preferences", authMiddleware, updateUserDietaryPreferences);
userRouter.post("/reset-dietary-preferences", authMiddleware, resetDietaryPreferences);
userRouter.post("/check-food-compatibility", authMiddleware, checkFoodCompatibility);
userRouter.get("/food-recommendations", authMiddleware, getFoodRecommendations);

export default userRouter;