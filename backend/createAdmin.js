import mongoose from "mongoose";
import bcrypt from "bcrypt";
import userModel from "./models/userModel.js";
import "dotenv/config";

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected");
  } catch (error) {
    console.log("DB Connection Error:", error);
    process.exit(1);
  }
};

// Create admin user
const createAdminUser = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await userModel.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log("Admin user already exists:");
      console.log("Email:", existingAdmin.email);
      console.log("Name:", existingAdmin.name);
      return;
    }

    // Admin user details
    const adminData = {
      name: "Admin",
      email: "admin@tastybites.com",
      password: "admin123456", // Change this to a secure password
      role: "admin"
    };

    // Hash password
    const salt = await bcrypt.genSalt(Number(process.env.SALT) || 10);
    const hashedPassword = await bcrypt.hash(adminData.password, salt);

    // Create admin user
    const newAdmin = new userModel({
      name: adminData.name,
      email: adminData.email,
      password: hashedPassword,
      role: adminData.role
    });

    const admin = await newAdmin.save();
    console.log("Admin user created successfully!");
    console.log("Email:", admin.email);
    console.log("Password:", adminData.password);
    console.log("Please change the password after first login.");
    
  } catch (error) {
    console.log("Error creating admin user:", error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the script
const main = async () => {
  await connectDB();
  await createAdminUser();
};

main();