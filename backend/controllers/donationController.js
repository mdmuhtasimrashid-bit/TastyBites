import Donation from "../models/donationModel.js";
import Charity from "../models/charityModel.js";
import restaurantModel from "../models/restaurantModel.js";
import foodModel from "../models/foodModel.js";

// Create a donation
export const donateFood = async (req, res) => {
    try {
        const { restaurantId, foodItems, charityId } = req.body;
        console.log("Creating donation with data:", {
            restaurantId,
            foodItems,
            charityId,
        });

        // Validate restaurant, charity, and food items
        const charity = await Charity.findById(charityId);
        if (!charity) {
            return res
                .status(400)
                .json({ success: false, message: "Invalid charity." });
        }
        // Optionally validate food items here
        // Allow donation even if restaurantId is null or not found
        const donation = await Donation.create({
            restaurantId,
            foodItems,
            charityId,
        });

        console.log("Donation created successfully:", donation);
        res.json({ success: true, donation });
    } catch (error) {
        console.error("Error creating donation:", error);
        res.status(500).json({
            success: false,
            message: "Error creating donation.",
        });
    }
};

// Get all charities
export const getCharities = async (req, res) => {
    try {
        const charities = await Charity.find({ partnered: true });
        res.json({ success: true, charities });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching charities.",
        });
    }
};

// Get donations for a restaurant
export const getDonationsByRestaurant = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        const donations = await Donation.find({ restaurantId })
            .populate("restaurantId")
            .populate("charityId")
            .populate("foodItems.foodId");
        res.json({ success: true, donations });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching donations.",
        });
    }
};

// Get donations for a charity
export const getDonationsByCharity = async (req, res) => {
    try {
        const { charityId } = req.params;
        const donations = await Donation.find({ charityId })
            .populate("restaurantId")
            .populate("foodItems.foodId");
        res.json({ success: true, donations });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching donations.",
        });
    }
};

// Get all donations
export const getAllDonations = async (req, res) => {
    try {
        console.log("Fetching all donations...");

        const donations = await Donation.find({})
            .populate("restaurantId")
            .populate("foodItems.foodId")
            .populate("charityId");

        console.log("Found donations:", donations.length);
        console.log("Donations data:", donations);

        res.json({ success: true, donations });
    } catch (error) {
        console.error("Error in getAllDonations:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching all donations.",
            error: error.message,
        });
    }
};
