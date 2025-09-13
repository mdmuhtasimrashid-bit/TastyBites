import express from "express";
import {
    getAllPaymentMethods,
    getEnabledPaymentMethods,
    createPaymentMethod,
    updatePaymentMethod,
    togglePaymentMethodStatus,
    deletePaymentMethod,
    initializeDefaultPaymentMethods
} from "../controllers/paymentController.js";

const router = express.Router();

// Public routes (for customers)
router.get('/enabled', getEnabledPaymentMethods);

// Admin routes (these would typically require admin authentication middleware)
router.get('/admin/all', getAllPaymentMethods);
router.post('/admin/create', createPaymentMethod);
router.put('/admin/:id', updatePaymentMethod);
router.patch('/admin/:id/toggle', togglePaymentMethodStatus);
router.delete('/admin/:id', deletePaymentMethod);
router.post('/admin/initialize', initializeDefaultPaymentMethods);

export default router;