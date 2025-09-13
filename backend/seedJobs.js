

import mongoose from "mongoose";
import dotenv from "dotenv";

let Job, Restaurant;
try {
  Job = (await import("./models/jobModel.js")).default || (await import("./models/jobModel.js"));
  Restaurant = (await import("./models/restaurantModel.js")).default || (await import("./models/restaurantModel.js"));
} catch (err) {
  console.error("Error importing models:", err);
  process.exit(1);
}
import { connectDB } from "./config/db.js";

dotenv.config();
connectDB();

async function seedJobs() {
  // Find a restaurant to associate jobs with
  const restaurant = await Restaurant.findOne();
  if (!restaurant) {
    console.log("No restaurant found. Please seed restaurants first.");
    process.exit(1);
  }

  const jobs = [
    {
      title: "Waiter/Waitress",
      description: "Serve food and drinks to customers, maintain cleanliness.",
      restaurant: restaurant._id,
      location: "Main Branch",
    },
    {
      title: "Chef",
      description: "Prepare meals, manage kitchen staff, ensure food quality.",
      restaurant: restaurant._id,
      location: "Main Branch",
    },
    {
      title: "Delivery Driver",
      description: "Deliver orders to customers, maintain delivery vehicle.",
      restaurant: restaurant._id,
      location: "Citywide",
    }
  ];

  await Job.deleteMany();
  await Job.insertMany(jobs);
  console.log("Sample jobs seeded.");
  process.exit(0);
}

seedJobs();
