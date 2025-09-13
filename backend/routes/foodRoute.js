import express from "express";
import { 
    addFood, 
    listFood, 
    getFood, 
    updateFood, 
    removeFood,
    getFilteredFoodList,
    getFoodsByDietaryPreferences,
    getFoodRecommendations,
    searchFoods,
    getFoodNutrition,
    getAllergenFreeAlternatives,
    getDietaryStats,
    // New browse and search functions
    browseFoodsByCategory,
    getPopularFoods,
    getNewFoods,
    getFoodSuggestions,
    advancedSearch,
    getFoodsByPriceRange,
    getFoodsByRating,
    getTrendingFoods,
    getFoodsByRestaurant
} from "../controllers/foodController.js";
import { checkFoodCompatibility } from "../controllers/userController.js";
import multer from "multer";
import authMiddleware from "../middleware/auth.js";
import { searchMiddleware } from "../middleware/searchMiddleware.js";

const foodRouter = express.Router();

// Search endpoints
foodRouter.get('/search/suggestions', searchMiddleware, getFoodSuggestions);
foodRouter.get('/search', searchMiddleware, searchFoods);
foodRouter.get('/search/advanced', searchMiddleware, advancedSearch);

// Image Storage Engine
const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        return cb(null, `${Date.now()}${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

// Basic CRUD routes
foodRouter.post("/add", authMiddleware, upload.single("image"), addFood);        
foodRouter.get("/list", listFood);

// Restaurant route - must be before other parameterized routes to avoid conflicts
foodRouter.get("/restaurant/:id", getFoodsByRestaurant);                // Get foods by restaurant ID
                              
// Browse and Search Routes (FR5) - Must come before parameterized routes
foodRouter.get("/browse/category/:category", browseFoodsByCategory);     // Browse by category
foodRouter.get("/browse/popular", getPopularFoods);                     // Browse popular foods
foodRouter.get("/browse/new", getNewFoods);                             // Browse new items
foodRouter.get("/browse/trending", getTrendingFoods);                   // Browse trending foods
foodRouter.get("/browse/price-range", getFoodsByPriceRange);            // Browse by price range
foodRouter.get("/browse/rating", getFoodsByRating);                     // Browse by rating

// Search routes with middleware
foodRouter.get("/search", searchMiddleware, searchFoods);                // Basic text search
foodRouter.get("/search/advanced", searchMiddleware, advancedSearch);    // Advanced search with filters
foodRouter.get("/search/suggestions", getFoodSuggestions);              // Get search suggestions

// Discounted foods route
import { getDiscountedFoods } from "../controllers/foodController.js";
foodRouter.get("/discounted", getDiscountedFoods); // Get discounted foods nearing expiry
// Static routes - Must come before parameterized routes
foodRouter.get("/stats", getDietaryStats);                      
foodRouter.get("/filtered", getFilteredFoodList);               

// Parameterized routes - Must come after static routes
foodRouter.get("/:id", getFood);                                
foodRouter.put("/:id", authMiddleware, upload.single("image"), updateFood);     
foodRouter.delete("/:id", authMiddleware, removeFood);                          

// Nutrition and compatibility routes
foodRouter.get("/:id/nutrition", getFoodNutrition);               

// Authenticated routes
foodRouter.post("/dietary-filtered", authMiddleware, getFoodsByDietaryPreferences); 
foodRouter.post("/check-compatibility", authMiddleware, checkFoodCompatibility);     
foodRouter.post("/recommendations", authMiddleware, getFoodRecommendations);         
foodRouter.post("/:id/alternatives", authMiddleware, getAllergenFreeAlternatives); 

export default foodRouter;