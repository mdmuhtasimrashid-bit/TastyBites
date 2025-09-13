import { Router } from 'express';
import { getFoodSuggestions } from '../controllers/searchController.js';
import { searchMiddleware } from '../middleware/searchMiddleware.js';

const router = Router();

// Search endpoints
router.get('/suggestions', searchMiddleware, getFoodSuggestions);

export default router;
