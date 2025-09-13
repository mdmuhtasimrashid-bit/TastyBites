import express from "express";
import { addRestaurant, listRestaurants, getRestaurant, updateRestaurant, deleteRestaurant } from "../controllers/restaurantController.js";
import authMiddleware from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const restaurantRouter = express.Router();

// Public routes with improved caching
restaurantRouter.get("/list", (req, res, next) => {
  // Add cache headers for GET requests
  res.set('Cache-Control', 'public, max-age=300'); // Cache for 5 minutes
  next();
}, listRestaurants);

restaurantRouter.get("/:id", (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=300');
  next();
}, getRestaurant);

// Admin routes with image upload support
restaurantRouter.post("/add", authMiddleware, upload.single('image'), addRestaurant);
restaurantRouter.put("/:id", authMiddleware, upload.single('image'), updateRestaurant);
restaurantRouter.delete("/:id", authMiddleware, deleteRestaurant);

export default restaurantRouter;
