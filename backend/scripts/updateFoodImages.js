// Script to update foods in the database with imageName field
// Run with: node scripts/updateFoodImages.js

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const foodModel = require('../models/foodModel');
const db = require('../config/db');

// Connect to DB
mongoose.connect(db.mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const uploadsDir = path.join(__dirname, '../uploads');

async function updateFoodImages() {
  // Get all foods
  const foods = await foodModel.find({});
  let updated = 0;
  for (const food of foods) {
    // Try to match food name to image file
    // Example: "Jar Ice Cream" => "food_1.png"
    // You may want to customize this mapping
    let imageFile = null;
    // Try to find an image file that includes part of the food name
    const files = fs.readdirSync(uploadsDir);
    for (const file of files) {
      if (file.toLowerCase().includes(food.name.replace(/\s+/g, '').toLowerCase())) {
        imageFile = file;
        break;
      }
    }
    // Fallback: assign a default image if not found
    if (!imageFile && files.length > 0) {
      imageFile = files[0];
    }
    if (imageFile) {
      food.imageName = imageFile;
      await food.save();
      updated++;
      console.log(`Updated ${food.name} with image ${imageFile}`);
    }
  }
  console.log(`Done. Updated ${updated} foods.`);
  mongoose.disconnect();
}

updateFoodImages();
