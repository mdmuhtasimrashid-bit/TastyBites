import Charity from './models/charityModel.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const charities = [
  {
    name: 'Food For All',
    description: 'Provides meals to the homeless and low-income families.',
    contactEmail: 'contact@foodforall.org',
    contactPhone: '123-456-7890',
    address: '123 Main St, Cityville',
    partnered: true
  },
  {
    name: 'Hunger Relief Network',
    description: 'Distributes surplus food to shelters and soup kitchens.',
    contactEmail: 'info@hungerrelief.net',
    contactPhone: '987-654-3210',
    address: '456 Elm St, Townsville',
    partnered: true
  },
  {
    name: 'Kids Nutrition Foundation',
    description: 'Supports nutrition programs for children in need.',
    contactEmail: 'hello@kidsnutrition.org',
    contactPhone: '555-123-4567',
    address: '789 Oak St, Villagetown',
    partnered: true
  }
];

async function seedCharities() {
  await mongoose.connect(process.env.MONGO_URI);
  await Charity.deleteMany({});
  await Charity.insertMany(charities);
  console.log('Charities seeded!');
  mongoose.disconnect();
}

seedCharities();
