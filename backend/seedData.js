import mongoose from "mongoose";
import foodModel from "./models/foodModel.js";
import restaurantModel from "./models/restaurantModel.js"; // New import
import { connectDB } from "./config/db.js";
import "dotenv/config";

// Sample food data to populate the database (full 32 items, abbreviated for brevity)
const sampleFoodData = [
  { name: "Greek salad", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Salad", image: "food_1.png" },
  { name: "Veg salad", price: 180, description: "Food provides essential nutrients for overall health and well-being", category: "Salad", image: "food_2.png" },
  { name: "Clover Salad", price: 160, description: "Food provides essential nutrients for overall health and well-being", category: "Salad", image: "food_3.png" },
  { name: "Chicken Salad", price: 240, description: "Food provides essential nutrients for overall health and well-being", category: "Salad", image: "food_4.png" },
  { name: "Lasagna Rolls", price: 140, description: "Food provides essential nutrients for overall health and well-being", category: "Rolls", image: "food_5.png" },
  { name: "Peri Peri Rolls", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Rolls", image: "food_6.png" },
  { name: "Chicken Rolls", price: 200, description: "Food provides essential nutrients for overall health and well-being", category: "Rolls", image: "food_7.png" },
  { name: "Veg Rolls", price: 150, description: "Food provides essential nutrients for overall health and well-being", category: "Rolls", image: "food_8.png" },
  { name: "Ripple Ice Cream", price: 140, description: "Food provides essential nutrients for overall health and well-being", category: "Deserts", image: "food_9.png" },
  { name: "Fruit Ice Cream", price: 220, description: "Food provides essential nutrients for overall health and well-being", category: "Deserts", image: "food_10.png" },
  { name: "Jar Ice Cream", price: 100, description: "Food provides essential nutrients for overall health and well-being", category: "Deserts", image: "food_11.png" },
  { name: "Vanilla Ice Cream", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Deserts", image: "food_12.png" },
  { name: "Chicken Sandwich", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Sandwich", image: "food_13.png" },
  { name: "Vegan Sandwich", price: 180, description: "Food provides essential nutrients for overall health and well-being", category: "Sandwich", image: "food_14.png" },
  { name: "Grilled Sandwich", price: 160, description: "Food provides essential nutrients for overall health and well-being", category: "Sandwich", image: "food_15.png" },
  { name: "Bread Sandwich", price: 240, description: "Food provides essential nutrients for overall health and well-being", category: "Sandwich", image: "food_16.png" },
  { name: "Cup Cake", price: 140, description: "Food provides essential nutrients for overall health and well-being", category: "Cake", image: "food_17.png" },
  { name: "Vegan Cake", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Cake", image: "food_18.png" },
  { name: "Butterscotch Cake", price: 200, description: "Food provides essential nutrients for overall health and well-being", category: "Cake", image: "food_19.png" },
  { name: "Sliced Cake", price: 150, description: "Food provides essential nutrients for overall health and well-being", category: "Cake", image: "food_20.png" },
  { name: "Garlic Mushroom ", price: 140, description: "Food provides essential nutrients for overall health and well-being", category: "Pure Veg", image: "food_21.png" },
  { name: "Fried Cauliflower", price: 220, description: "Food provides essential nutrients for overall health and well-being", category: "Pure Veg", image: "food_22.png" },
  { name: "Mix Veg Pulao", price: 130, description: "Food provides essential nutrients for overall health and well-being", category: "Pure Veg", image: "food_23.png" },
  { name: "Rice Zucchini", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Pure Veg", image: "food_24.png" },
  { name: "Cheese Pasta", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Pasta", image: "food_25.png" },
  { name: "Tomato Pasta", price: 180, description: "Food provides essential nutrients for overall health and well-being", category: "Pasta", image: "food_26.png" },
  { name: "Creamy Pasta", price: 160, description: "Food provides essential nutrients for overall health and well-being", category: "Pasta", image: "food_27.png" },
  { name: "Chicken Pasta", price: 240, description: "Food provides essential nutrients for overall health and well-being", category: "Pasta", image: "food_28.png" },
  { name: "Buttter Noodles", price: 140, description: "Food provides essential nutrients for overall health and well-being", category: "Noodles", image: "food_29.png" },
  { name: "Veg Noodles", price: 120, description: "Food provides essential nutrients for overall health and well-being", category: "Noodles", image: "food_30.png" },
  { name: "Somen Noodles", price: 200, description: "Food provides essential nutrients for overall health and well-being", category: "Noodles", image: "food_31.png" },
  { name: "Cooked Noodles", price: 150, description: "Food provides essential nutrients for overall health and well-being", category: "Noodles", image: "food_32.png" }
];

// Sample restaurants (now includes all 6 from seedRestaurants.js)
const sampleRestaurants = [
  {
    name: "Tasty Bites Central",
    description: "Fresh salads and rolls with a modern twist",
    address: "123 Food Street",
    city: "New York",
    phone: "212-555-0123",
    image: "restaurants/tasty-bites-central.jpg",
    cuisines: ["Salad", "Rolls", "Healthy"],
    rating: 4.5,
    isOpen: true,
    deliveryTime: 25
  },
  {
    name: "Vegan Delight",
    description: "Pure veg options for health-conscious foodies",
    address: "456 Green Ave",
    city: "Los Angeles",
    phone: "323-555-0124",
    image: "restaurants/vegan-delight.jpg",
    cuisines: ["Pure Veg", "Vegan", "Salad"],
    rating: 4.3,
    isOpen: true,
    deliveryTime: 30
  },
  {
    name: "Pasta Palace",
    description: "Italian pasta and noodles crafted to perfection",
    address: "789 Pasta Lane",
    city: "Chicago",
    phone: "312-555-0125",
    image: "restaurants/pasta-palace.jpg",
    cuisines: ["Italian", "Pasta", "Noodles"],
    rating: 4.4,
    isOpen: true,
    deliveryTime: 35
  },
  {
    name: "Sushi Master",
    description: "Authentic Japanese sushi and rolls",
    address: "321 Ocean Drive",
    city: "Miami",
    phone: "305-555-0126",
    image: "restaurants/sushi-master.jpg",
    cuisines: ["Japanese", "Sushi", "Asian"],
    rating: 4.6,
    isOpen: true,
    deliveryTime: 40
  },
  {
    name: "Mediterranean Haven",
    description: "Fresh Mediterranean cuisine with a modern twist",
    address: "567 Olive Street",
    city: "San Francisco",
    phone: "415-555-0127",
    image: "restaurants/mediterranean-haven.jpg",
    cuisines: ["Mediterranean", "Greek", "Healthy"],
    rating: 4.4,
    isOpen: true,
    deliveryTime: 35
  },
  {
    name: "Spice Route",
    description: "Authentic Indian curries and tandoor specialties",
    address: "890 Spice Road",
    city: "Houston",
    phone: "713-555-0128",
    image: "restaurants/spice-route.jpg",
    cuisines: ["Indian", "Curry", "Tandoor"],
    rating: 4.5,
    isOpen: true,
    deliveryTime: 45
  }
];

const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();

    // Clear existing data
    await foodModel.deleteMany({});
    console.log("Cleared existing food data");
    await restaurantModel.deleteMany({});
    console.log("Cleared existing restaurant data");

    // Insert sample restaurants
    const insertedRestaurants = await restaurantModel.insertMany(sampleRestaurants);
    console.log("Sample restaurants inserted successfully!");


    // Assign all 32 foods to every restaurant
    const foodsToInsert = [];
    for (const restaurant of insertedRestaurants) {
      for (const baseFood of sampleFoodData) {
        foodsToInsert.push({
          ...baseFood,
          name: baseFood.name + ' - ' + restaurant.name, // Unique name per restaurant
          restaurantId: restaurant._id,
          description: baseFood.description,
          price: baseFood.price,
          category: baseFood.category,
          image: baseFood.image,
          isAvailable: true
        });
      }
    }

    await foodModel.insertMany(foodsToInsert);
    console.log(`Sample food data inserted successfully! (${sampleFoodData.length} per restaurant)`);

    // Close connection
    mongoose.connection.close();
    console.log("Database connection closed");
  } catch (error) {
    console.error("Error seeding database:", error);
    mongoose.connection.close();
  }
};

seedDatabase();