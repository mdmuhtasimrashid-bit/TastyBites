import mongoose from "mongoose";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import restaurantModel from "./models/restaurantModel.js";

const restaurants = [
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

const seedRestaurants = async () => {
  try {
    await connectDB();
    
    // Clear existing restaurants
    await restaurantModel.deleteMany({});
    
    // Insert new restaurants
    await restaurantModel.insertMany(restaurants);
    
    console.log("Restaurants seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding restaurants:", error);
    process.exit(1);
  }
};

seedRestaurants();
