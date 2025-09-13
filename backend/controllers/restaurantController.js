import restaurantModel from "../models/restaurantModel.js";

// Add a new restaurant
const addRestaurant = async (req, res) => {
  try {
    const { name, description, address, city, phone, cuisines } = req.body;
    // If the image already contains 'restaurants/', don't add it again
    const image = req.file ? 
      (req.file.filename.startsWith('restaurants/') ? req.file.filename : `${req.file.filename}`) : null;
    
  //
    
    // Input validation
    if (!name || !description || !address || !city || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: "Please provide all required fields: name, description, address, city, phone" 
      });
    }

    const restaurant = new restaurantModel({
      name, 
      description, 
      address, 
      city, 
      phone, 
      image,
      cuisines: cuisines ? JSON.parse(cuisines) : []
    });
    
    await restaurant.save();
    res.status(201).json({ 
      success: true, 
      message: "Restaurant added successfully", 
      data: restaurant 
    });
  } catch (error) {
  // error logged for debugging
    res.status(500).json({ 
      success: false, 
      message: "Failed to add restaurant", 
      error: error.message 
    });
  }
};

// List all restaurants
const listRestaurants = async (req, res) => {
  try {
    const { city, search, page = 1, limit = 10, cuisine } = req.query;
    const skip = (page - 1) * limit;
    
    let filter = {};
    if (city) filter.city = new RegExp(city, 'i');
    if (search) filter.$text = { $search: search };
    if (cuisine) filter.cuisines = cuisine;

  //
    
    // Debug: Log image paths
    const allRestaurants = await restaurantModel.find(filter);
  //

    const total = await restaurantModel.countDocuments(filter);
    const restaurants = await restaurantModel
      .find(filter)
      .sort({ rating: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    // Add cache control headers for better performance
    res.set('Cache-Control', 'public, max-age=300'); // Cache for 5 minutes

    res.json({
      success: true,
      data: restaurants,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        hasMore: skip + restaurants.length < total
      }
    });
  } catch (error) {
  // error logged for debugging
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch restaurants",
      error: error.message 
    });
  }
};

// Get a single restaurant by ID
const getRestaurant = async (req, res) => {
  try {
    const restaurant = await restaurantModel.findById(req.params.id);
    if (!restaurant) return res.json({ success: false, message: "Restaurant not found" });
    res.json({ success: true, data: restaurant });
  } catch (error) {
    res.json({ success: false, message: "Error fetching restaurant" });
  }
};

// Update a restaurant
const updateRestaurant = async (req, res) => {
  try {
    const updated = await restaurantModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.json({ success: false, message: "Restaurant not found" });
    res.json({ success: true, message: "Restaurant updated", data: updated });
  } catch (error) {
    res.json({ success: false, message: "Error updating restaurant" });
  }
};

// Delete a restaurant
const deleteRestaurant = async (req, res) => {
  try {
    const deleted = await restaurantModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.json({ success: false, message: "Restaurant not found" });
    res.json({ success: true, message: "Restaurant deleted" });
  } catch (error) {
    res.json({ success: false, message: "Error deleting restaurant" });
  }
};

export { addRestaurant, listRestaurants, getRestaurant, updateRestaurant, deleteRestaurant };
