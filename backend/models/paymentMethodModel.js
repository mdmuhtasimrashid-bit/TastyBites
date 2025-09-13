import mongoose from "mongoose";

const paymentMethodSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    displayName: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    isEnabled: {
        type: Boolean,
        default: true
    },
    type: {
        type: String,
        enum: ['cash_on_delivery', 'mobile_banking', 'card', 'bank_transfer'],
        required: true
    },
    processingFee: {
        type: Number,
        default: 0
    },
    minAmount: {
        type: Number,
        default: 0
    },
    maxAmount: {
        type: Number,
        default: null
    },
    instructions: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        default: ''
    },
    sortOrder: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const PaymentMethod = mongoose.model("PaymentMethod", paymentMethodSchema);

export default PaymentMethod;