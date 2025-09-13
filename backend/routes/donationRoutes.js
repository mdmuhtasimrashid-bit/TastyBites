import express from "express";
import {
    donateFood,
    getCharities,
    getDonationsByRestaurant,
    getDonationsByCharity,
    getAllDonations,
} from "../controllers/donationController.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

router.get("/charities", getCharities);
router.post("/donate", authMiddleware, donateFood);
router.get("/all", authMiddleware, getAllDonations); // Restore auth middleware
router.get(
    "/restaurant/:restaurantId",
    authMiddleware,
    getDonationsByRestaurant
);
router.get("/charity/:charityId", authMiddleware, getDonationsByCharity);

export default router;
