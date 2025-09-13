import PaymentMethod from "../models/paymentMethodModel.js";

// Get all payment methods (for admin)
const getAllPaymentMethods = async (req, res) => {
    try {
        const paymentMethods = await PaymentMethod.find().sort({ sortOrder: 1 });
        res.json({
            success: true,
            data: paymentMethods
        });
    } catch (error) {
    // error logged for debugging
        res.status(500).json({
            success: false,
            message: "Error fetching payment methods"
        });
    }
};

// Get enabled payment methods (for customers)
const getEnabledPaymentMethods = async (req, res) => {
    try {
        const paymentMethods = await PaymentMethod.find({ isEnabled: true }).sort({ sortOrder: 1 });
        res.json({
            success: true,
            data: paymentMethods
        });
    } catch (error) {
    // error logged for debugging
        res.status(500).json({
            success: false,
            message: "Error fetching payment methods"
        });
    }
};

// Create new payment method
const createPaymentMethod = async (req, res) => {
    try {
        const {
            name,
            displayName,
            description,
            type,
            processingFee,
            minAmount,
            maxAmount,
            instructions,
            icon,
            sortOrder
        } = req.body;

        const paymentMethod = new PaymentMethod({
            name,
            displayName,
            description,
            type,
            processingFee: processingFee || 0,
            minAmount: minAmount || 0,
            maxAmount: maxAmount || null,
            instructions: instructions || '',
            icon: icon || '',
            sortOrder: sortOrder || 0
        });

        await paymentMethod.save();

        res.json({
            success: true,
            message: "Payment method created successfully",
            data: paymentMethod
        });
    } catch (error) {
    // error logged for debugging
        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                message: "Payment method with this name already exists"
            });
        } else {
            res.status(500).json({
                success: false,
                message: "Error creating payment method"
            });
        }
    }
};

// Update payment method
const updatePaymentMethod = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const paymentMethod = await PaymentMethod.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!paymentMethod) {
            return res.status(404).json({
                success: false,
                message: "Payment method not found"
            });
        }

        res.json({
            success: true,
            message: "Payment method updated successfully",
            data: paymentMethod
        });
    } catch (error) {
    // error logged for debugging
        res.status(500).json({
            success: false,
            message: "Error updating payment method"
        });
    }
};

// Toggle payment method status
const togglePaymentMethodStatus = async (req, res) => {
    try {
        const { id } = req.params;
        
        const paymentMethod = await PaymentMethod.findById(id);
        if (!paymentMethod) {
            return res.status(404).json({
                success: false,
                message: "Payment method not found"
            });
        }

        paymentMethod.isEnabled = !paymentMethod.isEnabled;
        await paymentMethod.save();

        res.json({
            success: true,
            message: `Payment method ${paymentMethod.isEnabled ? 'enabled' : 'disabled'} successfully`,
            data: paymentMethod
        });
    } catch (error) {
    // error logged for debugging
        res.status(500).json({
            success: false,
            message: "Error updating payment method status"
        });
    }
};

// Delete payment method
const deletePaymentMethod = async (req, res) => {
    try {
        const { id } = req.params;
        
        const paymentMethod = await PaymentMethod.findByIdAndDelete(id);
        if (!paymentMethod) {
            return res.status(404).json({
                success: false,
                message: "Payment method not found"
            });
        }

        res.json({
            success: true,
            message: "Payment method deleted successfully"
        });
    } catch (error) {
    // error logged for debugging
        res.status(500).json({
            success: false,
            message: "Error deleting payment method"
        });
    }
};

// Initialize default payment methods
const initializeDefaultPaymentMethods = async (req, res) => {
    try {
        const existingMethods = await PaymentMethod.countDocuments();
        
        if (existingMethods > 0) {
            return res.json({
                success: true,
                message: "Payment methods already initialized"
            });
        }

        const defaultMethods = [
            {
                name: 'cod',
                displayName: 'Cash on Delivery',
                description: 'Pay with cash when your order is delivered',
                type: 'cash_on_delivery',
                processingFee: 0,
                minAmount: 0,
                instructions: 'Please have exact change ready for the delivery person.',
                icon: '💵',
                sortOrder: 1,
                isEnabled: true
            },
            {
                name: 'bkash_manual',
                displayName: 'bKash (Manual)',
                description: 'Send money via bKash and provide transaction details',
                type: 'mobile_banking',
                processingFee: 0,
                minAmount: 50,
                instructions: 'Send money to: 01XXXXXXXXX. After payment, provide the transaction ID in the order notes.',
                icon: '📱',
                sortOrder: 2,
                isEnabled: true
            }
        ];

        await PaymentMethod.insertMany(defaultMethods);

        res.json({
            success: true,
            message: "Default payment methods initialized successfully",
            data: defaultMethods
        });
    } catch (error) {
    // error logged for debugging
        res.status(500).json({
            success: false,
            message: "Error initializing payment methods"
        });
    }
};

export {
    getAllPaymentMethods,
    getEnabledPaymentMethods,
    createPaymentMethod,
    updatePaymentMethod,
    togglePaymentMethodStatus,
    deletePaymentMethod,
    initializeDefaultPaymentMethods
};