import foodModel from "../models/foodModel.js";

// Get food suggestions based on partial search term
export const getFoodSuggestions = async (req, res) => {
    try {
        console.log('getFoodSuggestions called with query:', req.query);
        const { q: searchTerm } = req.query;
        if (!searchTerm || searchTerm.length < 2) {
            return res.json({
                success: true,
                data: {
                    foods: [],
                    categories: []
                }
            });
        }

        const searchRegex = new RegExp(searchTerm, 'i');

        // Get food suggestions
        const foodSuggestions = await foodModel.find({
            name: searchRegex,
            isAvailable: true
        })
        .select('name category price image dietaryTags')
        .limit(5);

        // Get category suggestions
        const categories = await foodModel.distinct('category', {
            category: searchRegex
        });

        return res.json({
            success: true,
            data: {
                foods: foodSuggestions,
                categories: categories
            }
        });
    } catch (error) {
        console.error('Error in getFoodSuggestions:', error);
        return res.status(500).json({
            success: false,
            message: "Error getting search suggestions"
        });
    }
};
