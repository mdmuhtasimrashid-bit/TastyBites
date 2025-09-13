import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../../context/StoreContext';
import { toast } from 'react-toastify';
import './RestaurantDetail.css';

const RestaurantDetail = () => {
    const { id } = useParams();
    const { 
        url, 
        token,
        addToCart,
        addToWishlist,
        cartItems,
        wishlistItems,
        dietaryPreferences,
        getFilteredFoodList
    } = useContext(StoreContext);
    const [restaurant, setRestaurant] = useState(null);
    const [foodItems, setFoodItems] = useState([]);
    const [filteredFoodItems, setFilteredFoodItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAllFoods, setShowAllFoods] = useState(false);

    useEffect(() => {
        const fetchRestaurantDetails = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch restaurant details
                const restaurantResponse = await axios.get(`${url}/api/restaurant/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (restaurantResponse.data.success) {
                    setRestaurant(restaurantResponse.data.data);
                } else {
                    setError('Failed to fetch restaurant details.');
                }

                // Fetch food items for the restaurant
                const foodResponse = await axios.get(`${url}/api/food/list?restaurantId=${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (foodResponse.data.success) {
                    setFoodItems(foodResponse.data.data);
                } else {
                    setError('Failed to fetch food items.');
                }
            } catch (err) {
                setError('An error occurred while fetching data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchRestaurantDetails();
        }
    }, [id, url, token]);
    
    // Apply dietary preferences filtering
    useEffect(() => {
        if (foodItems.length > 0) {
            // Apply our own filtering to the restaurant's food items
            const applyDietaryFilters = () => {
                // Check if user has any dietary preferences or allergies set
                const hasPreferences = dietaryPreferences && (
                    (dietaryPreferences.dietaryType && dietaryPreferences.dietaryType.length > 0) ||
                    (dietaryPreferences.allergies && dietaryPreferences.allergies.length > 0)
                );
                
                if (!hasPreferences || showAllFoods) {
                    setFilteredFoodItems(foodItems);
                    return;
                }
                
                // Filter food items based on dietary preferences and allergies
                const filtered = foodItems.filter((food) => {
                    // Filter out foods containing allergens the user is allergic to
                    if (dietaryPreferences.allergies && dietaryPreferences.allergies.length > 0 && food.allergens) {
                        const hasUserAllergies = food.allergens.some(allergen => 
                            dietaryPreferences.allergies.some(userAllergy => 
                                userAllergy.toLowerCase().includes(allergen.toLowerCase()) ||
                                allergen.toLowerCase().includes(userAllergy.toLowerCase())
                            )
                        );
                        if (hasUserAllergies) {
                            return false;
                        }
                    }
                    
                    // Filter based on dietary type preferences
                    if (dietaryPreferences.dietaryType && dietaryPreferences.dietaryType.length > 0) {
                        // If food has dietaryTags, check if any match user preferences
                        if (food.dietaryTags && food.dietaryTags.length > 0) {
                            return food.dietaryTags.some(tag => 
                                dietaryPreferences.dietaryType.includes(tag)
                            );
                        }
                        
                        // If no tags, fall back to name-based heuristics as in getFilteredFoodList
                        const foodName = food.name.toLowerCase();
                        return dietaryPreferences.dietaryType.some(preference => {
                            // Similar logic to getFilteredFoodList
                            switch(preference) {
                                case 'vegetarian':
                                    return foodName.includes('veg') || 
                                           !foodName.includes('meat') && 
                                           !foodName.includes('chicken') && 
                                           !foodName.includes('beef');
                                // Add more cases as needed
                                default:
                                    return true;
                            }
                        });
                    }
                    
                    return true;
                });
                
                setFilteredFoodItems(filtered);
            };
            
            applyDietaryFilters();
        }
    }, [foodItems, dietaryPreferences, showAllFoods]);

    if (loading) {
        return <p className="loading-message">Loading...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    if (!restaurant) {
        return <p className="no-data-message">Restaurant not found.</p>;
    }

    return (
        <div className="restaurant-detail-container">
            <div className="restaurant-header">
                {restaurant.image && (
                    <img 
                        src={`${url}/uploads/${restaurant.image}`} 
                        alt={restaurant.name}
                        className="restaurant-image"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `${url}/uploads/restaurants/placeholder.jpg`;
                        }}
                    />
                )}
                <h2>{restaurant.name}</h2>
                <div className="restaurant-info">
                    <p><strong>Address:</strong> {restaurant.address}, {restaurant.city}</p>
                    <p><strong>Cuisines:</strong> {restaurant.cuisines ? restaurant.cuisines.join(', ') : 'Various'}</p>
                    <p><strong>Rating:</strong> {restaurant.rating} ★</p>
                    <p><strong>Delivery Time:</strong> {restaurant.deliveryTime} minutes</p>
                    <p><strong>Status:</strong> {restaurant.isOpen ? 'Open' : 'Closed'}</p>
                </div>
                <p className="restaurant-description">{restaurant.description}</p>
            </div>

            <div className="menu-header">
                <h3>Our Menu</h3>
                
                {dietaryPreferences && (dietaryPreferences.dietaryType.length > 0 || dietaryPreferences.allergies.length > 0) && (
                    <div className="dietary-filter-toggle">
                        <label className="toggle-switch">
                            <input 
                                type="checkbox" 
                                checked={showAllFoods} 
                                onChange={() => setShowAllFoods(!showAllFoods)}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                        <span>{showAllFoods ? 'Showing all foods' : 'Showing foods matching your dietary preferences'}</span>
                    </div>
                )}
                
                {dietaryPreferences && dietaryPreferences.dietaryType.length > 0 && !showAllFoods && (
                    <div className="active-preferences">
                        <p>Active filters: {dietaryPreferences.dietaryType.join(', ')}</p>
                    </div>
                )}
                
                {dietaryPreferences && dietaryPreferences.allergies.length > 0 && !showAllFoods && (
                    <div className="active-allergies">
                        <p>Avoiding allergens: {dietaryPreferences.allergies.join(', ')}</p>
                    </div>
                )}
                
                {filteredFoodItems.length === 0 && foodItems.length > 0 && !showAllFoods && (
                    <div className="no-matching-foods">
                        <p>No foods match your dietary preferences. <button onClick={() => setShowAllFoods(true)}>Show all foods</button></p>
                    </div>
                )}
            </div>
            
            <div className="food-items-grid">
                {filteredFoodItems.length > 0 ? (
                    filteredFoodItems.map((item) => (
                        <div key={item._id} className="food-item-card">
                            <img 
                                src={item.image ? `${url}/uploads/${item.image}` : `${url}/uploads/placeholder.jpg`} 
                                alt={item.name} 
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = `${url}/uploads/placeholder.jpg`;
                                }}
                            />
                            <div className="food-item-details">
                                <h4>{item.name}</h4>
                                <p className="food-item-price">${item.price.toFixed(2)}</p>
                                {item.discountPrice && (
                                    <p className="food-item-discount">
                                        <span className="original-price">${item.price.toFixed(2)}</span> 
                                        <span className="discount-price">${item.discountPrice.toFixed(2)}</span>
                                        <span className="discount-badge">-{item.discountPercentage}%</span>
                                    </p>
                                )}
                                <div className="food-item-buttons">
                                    <button 
                                        className="add-to-cart-btn" 
                                        onClick={() => {
                                            addToCart(item);
                                            toast.success(`Added ${item.name} to cart!`);
                                        }}
                                    >
                                        {cartItems[item._id] ? `In Cart (${cartItems[item._id]})` : 'Add to Cart'}
                                    </button>
                                    <button 
                                        className={`wishlist-btn ${wishlistItems[item._id] ? 'in-wishlist' : ''}`}
                                        onClick={() => {
                                            addToWishlist(item._id);
                                        }}
                                    >
                                        {wishlistItems[item._id] ? '♥' : '♡'}
                                    </button>
                                </div>
                                {item.dietaryTags && item.dietaryTags.length > 0 && (
                                    <div className="dietary-tags">
                                        {item.dietaryTags.map((tag, index) => (
                                            <span key={index} className="dietary-tag">{tag}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <p>No food items available for this restaurant.</p>
                )}
            </div>
        </div>
    );
};

export default RestaurantDetail;