// Search middleware for validation and preprocessing
export const searchMiddleware = (req, res, next) => {
    try {
        console.log('Search middleware triggered:', req.path, req.query);
        // Validate and sanitize search query
        if (req.query.q) {
            req.query.q = req.query.q.trim();
            
            // Prevent extremely long queries
            if (req.query.q.length > 100) {
                return res.json({
                    success: false,
                    message: "Search query too long. Maximum 100 characters allowed."
                });
            }
            
            // Basic XSS prevention
            req.query.q = req.query.q.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        }
        
        // Validate pagination parameters
        if (req.query.page) {
            const page = parseInt(req.query.page);
            if (isNaN(page) || page < 1) {
                req.query.page = 1;
            } else if (page > 1000) { // Prevent excessive pagination
                req.query.page = 1000;
            }
        }
        
        if (req.query.limit) {
            const limit = parseInt(req.query.limit);
            if (isNaN(limit) || limit < 1) {
                req.query.limit = 20;
            } else if (limit > 100) { // Prevent excessive results
                req.query.limit = 100;
            }
        }
        
        // Validate sortBy parameter
        const validSortOptions = [
            'relevance', 'name', 'price', 'rating', 'popular', 'newest', 
            'preparationTime', 'calories', 'protein'
        ];
        
        if (req.query.sortBy && !validSortOptions.includes(req.query.sortBy)) {
            req.query.sortBy = 'relevance';
        }
        
        // Validate category parameter
        if (req.query.category) {
            req.query.category = req.query.category.trim();
        }
        
        // Validate dietary tags
        if (req.query.dietaryTags) {
            const validDietaryTags = [
                'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free',
                'halal', 'kosher', 'keto', 'paleo', 'low-carb', 'high-protein',
                'low-sodium', 'sugar-free', 'organic'
            ];
            
            let dietaryTags = Array.isArray(req.query.dietaryTags) ? 
                req.query.dietaryTags : [req.query.dietaryTags];
            
            req.query.dietaryTags = dietaryTags.filter(tag => 
                validDietaryTags.includes(tag.toLowerCase())
            );
        }
        
        // Validate spice level
        if (req.query.spiceLevel) {
            const validSpiceLevels = ['mild', 'medium', 'hot', 'very-hot', 'none'];
            if (!validSpiceLevels.includes(req.query.spiceLevel)) {
                delete req.query.spiceLevel;
            }
        }
        
        // Validate price range
        if (req.query.priceMin || req.query.priceMax) {
            const priceMin = parseFloat(req.query.priceMin);
            const priceMax = parseFloat(req.query.priceMax);
            
            if (isNaN(priceMin) || priceMin < 0) {
                delete req.query.priceMin;
            }
            if (isNaN(priceMax) || priceMax < 0) {
                delete req.query.priceMax;
            }
            
            // Ensure min is not greater than max
            if (req.query.priceMin && req.query.priceMax && 
                parseFloat(req.query.priceMin) > parseFloat(req.query.priceMax)) {
                delete req.query.priceMin;
                delete req.query.priceMax;
            }
        }
        
        // Validate rating
        if (req.query.minRating) {
            const rating = parseFloat(req.query.minRating);
            if (isNaN(rating) || rating < 0 || rating > 5) {
                delete req.query.minRating;
            }
        }
        
        // Add search metadata for analytics (optional)
        req.searchMetadata = {
            timestamp: new Date(),
            userAgent: req.headers['user-agent'],
            ip: req.ip
        };
        
        next();
    } catch (error) {
        console.log('Search middleware error:', error);
        res.json({ 
            success: false, 
            message: "Error processing search request" 
        });
    }
};