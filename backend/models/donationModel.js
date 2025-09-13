import mongoose from "mongoose";

const donationSchema = new mongoose.Schema({
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "restaurant",
        required: false,
    },
    foodItems: [
        {
            foodId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "food",
                required: true,
            },
            quantity: { type: Number, default: 1 },
        },
    ],
    charityId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Charity",
        required: true,
    },
    donatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Donation", donationSchema);
