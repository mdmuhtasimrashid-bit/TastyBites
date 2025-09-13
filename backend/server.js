import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import wishlistRouter from "./routes/wishlistRoutes.js";
import dietaryPreferencesRouter from "./routes/dietaryPreferencesRoutes.js";
import paymentRouter from "./routes/paymentRoutes.js";
import searchRouter from "./routes/searchRoutes.js";
import restaurantRouter from "./routes/restaurantRoutes.js"; // New import
import donationRouter from "./routes/donationRoutes.js";
import jobRouter from "./routes/jobRoutes.js";
import "dotenv/config";

// app config
const app = express();
const port = process.env.PORT || 4000;

// middlewares
app.use(express.json());
app.use(cors());  // Simplified CORS to allow all origins for testing

// Add headers for images and CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  // Add proper caching headers for images
  if (req.url.match(/\.(jpg|jpeg|png|gif)$/)) {
    res.header('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    res.header('Content-Type', 'image/' + req.url.split('.').pop());
  }
  
  next();
});

// DB connection
connectDB();

// Static files
app.use("/images", express.static("restaurants")); // Serve restaurant images
app.use("/images", express.static("uploads")); // Serve other uploads
app.use("/uploads", express.static("uploads")); // For direct upload access

// API endpoints
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/dietary-preferences", dietaryPreferencesRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/food", foodRouter); // Main food routes
app.use("/api/search", searchRouter); // Search-specific routes

app.use("/api/donation", donationRouter); // Donation routes
app.use("/api/restaurant", restaurantRouter); // New restaurant routes

// Job routes
app.use("/api/jobs", jobRouter);

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    message: "TastyBites API Working",
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "2.1.0",
    features: [
      "User Management",
      "Food Management",
      "Cart & Wishlist",
      "Order Processing",
      "Dietary Preferences",
      "Allergy Management",
      "Food Filtering",
      "Nutritional Information",
      "Enhanced Browse & Search",
      "Advanced Food Discovery",
      "Smart Recommendations",
      "Restaurant Management" // New feature
    ]
  });
});

// API documentation endpoint (updated with restaurant docs)
app.get("/api/docs", (req, res) => {
  res.json({
    success: true,
    documentation: {
      baseUrl: `http://localhost:${port}`,
      endpoints: {
        // ... (existing endpoints from your original server.js)
        restaurant: { // New section
          add: "POST /api/restaurant/add",
          list: "GET /api/restaurant/list",
          getById: "GET /api/restaurant/:id",
          update: "PUT /api/restaurant/:id",
          delete: "DELETE /api/restaurant/:id"
        },
        food: {
          // ... (existing, but note: now supports ?restaurantId filter for menus)
        }
        // ... (rest from original)
      }
    }
  });
});

// ... (The rest of the file, like error handling, remains as in your original attachment.)
// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server Started on port: ${port}`);
  console.log(`API Documentation available at: http://localhost:${port}/api/docs`);
  console.log(`Search Help available at: http://localhost:${port}/api/search/help`);
});
