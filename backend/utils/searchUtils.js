// Utility functions for search functionality

// Build MongoDB search query based on text input
export const buildSearchQuery = (searchTerm, category = null) => {
    let searchQuery = { isAvailable: true };
    
    if (searchTerm && searchTerm.trim().length > 0) {
        const searchRegex = new RegExp(searchTerm.trim(), 'i');
        
        searchQuery.$or = [
            { name: searchRegex },
            { description: searchRegex },
            { category: searchRegex },
            { mainIngredients: { $elemMatch: { $regex: searchRegex } } },
            { healthBenefits: { $elemMatch: { $regex: searchRegex } } },
            { dietaryTags: { $elemMatch: { $regex: searchRegex } } }
        ];
    }
    
    // Add category filter if specified
    if (category && category !== 'all') {
        searchQuery.category = category;
    }
    
    return searchQuery;
};

// Get sort options based on sortBy parameter
export const getSortOptions = (sortBy) => {
    const sortOptions = {
        'relevance': { isPopular: -1, rating: -1, reviewCount: -1 },
        'name': { name: 1 },
        'name-desc': { name: -1 },
        'price': { price: 1 },
        'price-desc': { price: -1 },
        'rating': { rating: -1, reviewCount: -1 },
        'popular': { isPopular: -1, rating: -1 },
        'newest': { createdAt: -1 },
        'oldest': { createdAt: 1 },
        'preparationTime': { preparationTime: 1 },
        'calories': { 'nutritionalInfo.calories': 1 },
        'calories-desc': { 'nutritionalInfo.calories': -1 },
        'protein': { 'nutritionalInfo.protein': -1 },
        'alphabetical': { name: 1 }
    };
    
    return sortOptions[sortBy] || sortOptions['relevance'];
};

// Format search results with relevance scoring
export const formatSearchResults = (foods, searchTerm) => {
    if (!searchTerm || searchTerm.trim().length === 0) {
        return foods;
    }
    
    const term = searchTerm.toLowerCase().trim();
    
    return foods.map(food => {
        let relevanceScore = 0;
        
        // Calculate relevance score
        if (food.name.toLowerCase().includes(term)) {
            relevanceScore += 10;
            if (food.name.toLowerCase().startsWith(term)) {
                relevanceScore += 5; // Boost for name starting with search term
            }
        }
        
        if (food.description.toLowerCase().includes(term)) {
            relevanceScore += 5;
        }
        
        if (food.category.toLowerCase().includes(term)) {
            relevanceScore += 7;
        }
        
        if (food.mainIngredients && food.mainIngredients.some(ingredient => 
            ingredient.toLowerCase().includes(term))) {
            relevanceScore += 3;
        }
        
        if (food.dietaryTags && food.dietaryTags.some(tag => 
            tag.toLowerCase().includes(term))) {
            relevanceScore += 4;
        }
        
        if (food.healthBenefits && food.healthBenefits.some(benefit => 
            benefit.toLowerCase().includes(term))) {
            relevanceScore += 2;
        }
        
        // Boost popular and highly rated items
        if (food.isPopular) relevanceScore += 2;
        if (food.rating >= 4) relevanceScore += 1;
        
        return {
            ...food.toObject(),
            relevanceScore
        };
    }).sort((a, b) => b.relevanceScore - a.relevanceScore);
};

// Build advanced filter query
export const buildAdvancedFilterQuery = (filters) => {
    let query = { isAvailable: true };
    
    // Text search
    if (filters.q && filters.q.trim().length > 0) {
        const searchRegex = new RegExp(filters.q.trim(), 'i');
        query.$or = [
            { name: searchRegex },
            { description: searchRegex },
            { mainIngredients: { $elemMatch: { $regex: searchRegex } } }
        ];
    }
    
    // Category filter
    if (filters.category && filters.category !== 'all') {
        query.category = filters.category;
    }
    
    // Dietary tags filter
    if (filters.dietaryTags && filters.dietaryTags.length > 0) {
        query.dietaryTags = { $in: filters.dietaryTags };
    }
    
    // Allergen exclusion
    if (filters.excludeAllergens && filters.excludeAllergens.length > 0) {
        query.allergens = { $nin: filters.excludeAllergens };
    }
    
    // Price range
    if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
        query.price = {};
        if (filters.priceMin !== undefined) query.price.$gte = Number(filters.priceMin);
        if (filters.priceMax !== undefined) query.price.$lte = Number(filters.priceMax);
    }
    
    // Spice level
    if (filters.spiceLevel) {
        query.spiceLevel = filters.spiceLevel;
    }
    
    // Preparation time
    if (filters.maxPrepTime) {
        query.preparationTime = { $lte: Number(filters.maxPrepTime) };
    }
    
    // Rating filter
    if (filters.minRating) {
        query.rating = { $gte: Number(filters.minRating) };
    }
    
    // Nutritional filters
    if (filters.maxCalories) {
        query['nutritionalInfo.calories'] = { $lte: Number(filters.maxCalories) };
    }
    
    if (filters.minProtein) {
        query['nutritionalInfo.protein'] = { $gte: Number(filters.minProtein) };
    }
    
    if (filters.maxSodium) {
        query['nutritionalInfo.sodium'] = { $lte: Number(filters.maxSodium) };
    }
    
    // Health benefits filter
    if (filters.healthBenefits && filters.healthBenefits.length > 0) {
        query.healthBenefits = { $in: filters.healthBenefits };
    }
    
    // Special flags
    if (filters.popularOnly === 'true') {
        query.isPopular = true;
    }
    
    if (filters.newOnly === 'true') {
        query.isNew = true;
    }
    
    return query;
};

// Get search suggestions based on partial input
export const getSearchSuggestions = async (partial, limit = 5) => {
    try {
        const suggestions = {
            foods: [],
            categories: [],
            ingredients: [],
            dietaryTags: []
        };
        
        if (partial.length < 2) return suggestions;
        
        const regex = new RegExp(partial, 'i');
        
        // Food name suggestions
        const foodSuggestions = await foodModel.find({
            name: regex,
            isAvailable: true
        }).select('name category').limit(limit);
        
        suggestions.foods = foodSuggestions.map(food => ({
            name: food.name,
            category: food.category
        }));
        
        // Category suggestions
        const categories = await foodModel.distinct('category', {
            category: regex
        });
        suggestions.categories = categories.slice(0, 3);
        
        // Ingredient suggestions
        const ingredientMatches = await foodModel.find({
            mainIngredients: { $elemMatch: { $regex: regex } },
            isAvailable: true
        }).select('mainIngredients').limit(3);
        
        const uniqueIngredients = [...new Set(
            ingredientMatches.flatMap(food => 
                food.mainIngredients.filter(ing => 
                    ing.toLowerCase().includes(partial.toLowerCase())
                )
            )
        )];
        suggestions.ingredients = uniqueIngredients.slice(0, 5);
        
        // Dietary tag suggestions
        const dietaryTags = await foodModel.distinct('dietaryTags', {
            dietaryTags: { $elemMatch: { $regex: regex } }
        });
        suggestions.dietaryTags = dietaryTags.slice(0, 3);
        
        return suggestions;
    } catch (error) {
    // error logged for debugging
        return { foods: [], categories: [], ingredients: [], dietaryTags: [] };
    }
};

// Helper function to highlight search terms in results
export const highlightSearchTerm = (text, searchTerm) => {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
};

// Build faceted search aggregation
export const buildFacetedSearch = (baseQuery) => {
    return [
        { $match: baseQuery },
        {
            $facet: {
                results: [
                    { $sort: { isPopular: -1, rating: -1 } },
                    { $limit: 20 }
                ],
                categoryFacets: [
                    {
                        $group: {
                            _id: '$category',
                            count: { $sum: 1 },
                            avgPrice: { $avg: '$price' }
                        }
                    },
                    { $sort: { count: -1 } }
                ],
                dietaryFacets: [
                    { $unwind: '$dietaryTags' },
                    {
                        $group: {
                            _id: '$dietaryTags',
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { count: -1 } }
                ],
                priceFacets: [
                    {
                        $group: {
                            _id: {
                                $switch: {
                                    branches: [
                                        { case: { $lt: ['$price', 10] }, then: '0-10' },
                                        { case: { $lt: ['$price', 20] }, then: '10-20' },
                                        { case: { $lt: ['$price', 30] }, then: '20-30' },
                                        { case: { $lt: ['$price', 50] }, then: '30-50' }
                                    ],
                                    default: '50+'
                                }
                            },
                            count: { $sum: 1 },
                            avgPrice: { $avg: '$price' }
                        }
                    },
                    { $sort: { '_id': 1 } }
                ],
                ratingFacets: [
                    {
                        $group: {
                            _id: {
                                $switch: {
                                    branches: [
                                        { case: { $gte: ['$rating', 4.5] }, then: '4.5+' },
                                        { case: { $gte: ['$rating', 4.0] }, then: '4.0-4.5' },
                                        { case: { $gte: ['$rating', 3.0] }, then: '3.0-4.0' },
                                        { case: { $gte: ['$rating', 2.0] }, then: '2.0-3.0' }
                                    ],
                                    default: 'Under 2.0'
                                }
                            },
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { '_id': -1 } }
                ]
            }
        }
    ];
};

// Generate search analytics data
export const generateSearchAnalytics = (searchResults, searchTerm, filters) => {
    const analytics = {
        searchTerm,
        resultsCount: searchResults.length,
        avgPrice: 0,
        avgRating: 0,
        categoryBreakdown: {},
        dietaryBreakdown: {},
        hasResults: searchResults.length > 0
    };
    
    if (searchResults.length > 0) {
        // Calculate averages
        analytics.avgPrice = searchResults.reduce((sum, food) => sum + food.price, 0) / searchResults.length;
        
        const ratedFoods = searchResults.filter(food => food.rating > 0);
        if (ratedFoods.length > 0) {
            analytics.avgRating = ratedFoods.reduce((sum, food) => sum + food.rating, 0) / ratedFoods.length;
        }
        
        // Category breakdown
        searchResults.forEach(food => {
            analytics.categoryBreakdown[food.category] = 
                (analytics.categoryBreakdown[food.category] || 0) + 1;
        });
        
        // Dietary tags breakdown
        searchResults.forEach(food => {
            if (food.dietaryTags) {
                food.dietaryTags.forEach(tag => {
                    analytics.dietaryBreakdown[tag] = 
                        (analytics.dietaryBreakdown[tag] || 0) + 1;
                });
            }
        });
    }
    
    return analytics;
};