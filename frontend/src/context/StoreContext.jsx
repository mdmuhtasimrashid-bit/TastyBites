import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});
    const [wishlistItems, setWishlistItems] = useState({});

    // Persist cartItems to localStorage
    useEffect(() => {
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
    }, [cartItems]);

    // Persist wishlistItems to localStorage
    useEffect(() => {
        localStorage.setItem("wishlistItems", JSON.stringify(wishlistItems));
    }, [wishlistItems]);
    const apiUrl = "http://localhost:4000"; // Base API URL
    const [token, setToken] = useState("");
    const [food_list, setFoodList] = useState([]);
    const [restaurant_list, setRestaurantList] = useState([]); // New state for restaurants
    const [current_restaurant, setCurrentRestaurant] = useState(null); // New state for selected restaurant
    const [userProfile, setUserProfile] = useState({
        _id: "",
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
    });
    const [dietaryPreferences, setDietaryPreferences] = useState({
        dietaryType: [],
        allergies: [],
        customAllergy: "",
    });

    // Removed placeholder enhancedFoodList. Use real food_list from backend only.

    const addToCart = async (food) => {
        // food can be either food object or just id (for backward compatibility)
        const itemId = typeof food === "object" ? food._id : food;
        if (!token) {
            toast.error("Please login to add items to cart");
            return;
        }
        setCartItems((prev) => ({
            ...prev,
            [itemId]: prev[itemId] ? prev[itemId] + 1 : 1,
        }));
        // Ensure food_list contains the discounted food with correct price
        if (typeof food === "object") {
            setFoodList((prevList) => {
                const exists = prevList.some((f) => f._id === itemId);
                if (exists) {
                    // Update discountPrice if present
                    return prevList.map((f) =>
                        f._id === itemId ? { ...f, ...food } : f
                    );
                } else {
                    // Add the discounted food to food_list
                    return [...prevList, food];
                }
            });
        }
        try {
            // Always send only the foodId to the backend
            await axios.post(
                `${apiUrl}/api/cart/add`,
                { userId: userProfile._id, itemId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("Added to cart");
        } catch (error) {
            setCartItems((prev) => ({
                ...prev,
                [itemId]: (prev[itemId] || 0) - 1,
            }));
            toast.error("Error adding to cart");
        }
    };

    const removeFromCart = async (itemId) => {
        if (!token) {
            toast.error("Please login first");
            return;
        }
        setCartItems((prev) => ({
            ...prev,
            [itemId]: Math.max((prev[itemId] || 0) - 1, 0),
        }));
        try {
            await axios.post(
                `${apiUrl}/api/cart/remove`,
                { foodId: itemId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
        } catch (error) {
            setCartItems((prev) => ({
                ...prev,
                [itemId]: (prev[itemId] || 0) + 1,
            }));
            toast.error("Error removing from cart");
        }
    };

    const getTotalCartAmount = () => {
        let total = 0;
        for (const itemId in cartItems) {
            if (cartItems[itemId] > 0) {
                const foodItem = food_list.find((food) => food._id === itemId);
                if (foodItem) {
                    // Use discountPrice if available, else price
                    const price = foodItem.discountPrice
                        ? typeof foodItem.discountPrice === "string"
                            ? parseFloat(foodItem.discountPrice)
                            : foodItem.discountPrice
                        : typeof foodItem.price === "string"
                        ? parseFloat(foodItem.price)
                        : foodItem.price;
                    total += price * cartItems[itemId];
                }
            }
        }
        return total;
    };

    const fetchFoodList = async () => {
        try {
            const response = await axios.get(`${apiUrl}/api/food/list`);
            if (response.data.success) {
                setFoodList(response.data.data);
            } else {
                toast.error("Error fetching food items");
            }
        } catch (error) {
            toast.error("Error fetching food items");
            console.error("Error fetching food items:", error);
        }
    };

    // Removed getEnhancedFoodItem. Use food_list directly.

    const getFilteredFoodList = () => {
        console.log("🔍 getFilteredFoodList called");
        console.log("📊 Dietary preferences:", dietaryPreferences);
        console.log("📋 Total food items:", food_list.length);

        // If no preferences set, show all food
        if (
            !dietaryPreferences.dietaryType.length &&
            !dietaryPreferences.allergies.length
        ) {
            console.log("✅ No preferences set, showing all items");
            return food_list;
        }

        const filteredList = food_list.filter((food) => {
            // CRITICAL: Exclude items that contain user's allergens
            if (dietaryPreferences.allergies.length > 0) {
                const hasUserAllergies =
                    food.allergens &&
                    food.allergens.some((allergen) =>
                        dietaryPreferences.allergies.some(
                            (userAllergy) =>
                                userAllergy
                                    .toLowerCase()
                                    .includes(allergen.toLowerCase()) ||
                                allergen
                                    .toLowerCase()
                                    .includes(userAllergy.toLowerCase())
                        )
                    );
                if (hasUserAllergies) {
                    return false; // Exclude items with user's allergens
                }
            }

            // Smart dietary filtering based on food names and user preferences
            if (dietaryPreferences.dietaryType.length > 0) {
                const foodName = food.name.toLowerCase();

                // Create a compatibility score
                let isCompatible = false;

                // Check each user dietary preference
                for (const preference of dietaryPreferences.dietaryType) {
                    switch (preference) {
                        case "vegetarian":
                            // Vegetarian-friendly items
                            if (
                                foodName.includes("veg") ||
                                foodName.includes("salad") ||
                                foodName.includes("pasta") ||
                                foodName.includes("noodles") ||
                                foodName.includes("bread") ||
                                foodName.includes("rice") ||
                                foodName.includes("mushroom") ||
                                foodName.includes("cauliflower") ||
                                (!foodName.includes("chicken") &&
                                    !foodName.includes("meat") &&
                                    !foodName.includes("fish") &&
                                    !foodName.includes("beef"))
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "vegan":
                            // Vegan-friendly items (subset of vegetarian, no dairy)
                            if (
                                (foodName.includes("veg") &&
                                    !foodName.includes("cheese")) ||
                                (foodName.includes("salad") &&
                                    !foodName.includes("cheese")) ||
                                foodName.includes("mushroom") ||
                                foodName.includes("cauliflower") ||
                                (foodName.includes("rice") &&
                                    !foodName.includes("cream")) ||
                                (foodName.includes("bread") &&
                                    !foodName.includes("butter"))
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "gluten-free":
                            // Gluten-free items (no bread, pasta, noodles)
                            if (
                                foodName.includes("salad") ||
                                foodName.includes("rice") ||
                                foodName.includes("mushroom") ||
                                foodName.includes("cauliflower") ||
                                (foodName.includes("ice cream") &&
                                    !foodName.includes("cookie"))
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "dairy-free":
                            // Dairy-free items
                            if (
                                !foodName.includes("cheese") &&
                                !foodName.includes("cream") &&
                                !foodName.includes("ice cream") &&
                                !foodName.includes("cake") &&
                                (foodName.includes("veg") ||
                                    foodName.includes("salad") ||
                                    foodName.includes("rice") ||
                                    foodName.includes("bread"))
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "nut-free":
                            // Most items are nut-free unless specifically containing nuts
                            if (
                                !foodName.includes("nut") &&
                                !foodName.includes("almond") &&
                                !foodName.includes("peanut")
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "halal":
                        case "kosher":
                            // Halal/Kosher - most items except pork (which we don't have)
                            if (
                                !foodName.includes("pork") &&
                                !foodName.includes("bacon")
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "keto":
                            // Keto - low carb items
                            if (
                                foodName.includes("salad") ||
                                foodName.includes("mushroom") ||
                                foodName.includes("cauliflower") ||
                                (foodName.includes("chicken") &&
                                    !foodName.includes("roll"))
                            ) {
                                isCompatible = true;
                            }
                            break;

                        case "paleo":
                            // Paleo - whole foods
                            if (
                                foodName.includes("salad") ||
                                foodName.includes("mushroom") ||
                                foodName.includes("cauliflower") ||
                                (foodName.includes("chicken") &&
                                    !foodName.includes("roll"))
                            ) {
                                isCompatible = true;
                            }
                            break;

                        default:
                            // For any other preferences, be permissive
                            isCompatible = true;
                            break;
                    }

                    // If compatible with any preference, include the item
                    if (isCompatible) break;
                }

                return isCompatible;
            }

            return true;
        });

        console.log(
            `🎯 Filtered from ${food_list.length} to ${filteredList.length} items`
        );
        console.log(
            "🍽️ Sample filtered items:",
            filteredList.slice(0, 3).map((f) => f.name)
        );

        return filteredList;
    };

    const addToWishlist = async (itemId) => {
        if (!token) {
            toast.error("Please login to add items to wishlist");
            return;
        }
        setWishlistItems((prev) => ({ ...prev, [itemId]: true }));
        try {
            await axios.post(
                `${apiUrl}/api/wishlist/add`,
                { foodId: itemId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("Added to wishlist");
        } catch (error) {
            setWishlistItems((prev) => {
                const newState = { ...prev };
                delete newState[itemId];
                return newState;
            });
            toast.error("Error adding to wishlist");
        }
    };

    const removeFromWishlist = async (itemId) => {
        if (!token) {
            toast.error("Please login first");
            return;
        }
        setWishlistItems((prev) => {
            const newState = { ...prev };
            delete newState[itemId];
            return newState;
        });
        try {
            await axios.post(
                `${apiUrl}/api/wishlist/remove`,
                { foodId: itemId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("Removed from wishlist");
        } catch (error) {
            setWishlistItems((prev) => ({ ...prev, [itemId]: true }));
            toast.error("Error removing from wishlist");
        }
    };

    // Load cart from backend or localStorage
    const loadCardData = async (token) => {
        try {
            const response = await axios.post(
                `${apiUrl}/api/cart/get`,
                { userId: userProfile._id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success && response.data.cartData) {
                setCartItems(response.data.cartData);
            } else {
                // fallback to localStorage if backend fails
                const savedCart = localStorage.getItem("cartItems");
                if (savedCart) setCartItems(JSON.parse(savedCart));
            }
        } catch (error) {
            const savedCart = localStorage.getItem("cartItems");
            if (savedCart) setCartItems(JSON.parse(savedCart));
        }
    };

    // Load wishlist from backend or localStorage
    const loadWishlistData = async (token) => {
        try {
            const response = await axios.post(
                `${apiUrl}/api/wishlist/get`,
                { userId: userProfile._id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success && response.data.wishlistData) {
                setWishlistItems(response.data.wishlistData);
            } else {
                // fallback to localStorage if backend fails
                const savedWishlist = localStorage.getItem("wishlistItems");
                if (savedWishlist) setWishlistItems(JSON.parse(savedWishlist));
            }
        } catch (error) {
            const savedWishlist = localStorage.getItem("wishlistItems");
            if (savedWishlist) setWishlistItems(JSON.parse(savedWishlist));
        }
    };

    const loadDietaryPreferences = async (token) => {
        try {
            const response = await axios.get(
                `${apiUrl}/api/dietary-preferences/profile`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success && response.data.profile) {
                setDietaryPreferences(response.data.profile.dietaryPreferences);
                console.log(
                    "✅ Loaded dietary preferences:",
                    response.data.profile.dietaryPreferences
                );
            }
        } catch (error) {
            console.log("Error loading dietary preferences:", error);
            // Fallback to localStorage
            const savedPreferences = localStorage.getItem("dietaryPreferences");
            if (savedPreferences) {
                setDietaryPreferences(JSON.parse(savedPreferences));
            }
        }
    };

    const updateDietaryPreferences = async (newPreferences) => {
        if (!token) {
            toast.error("You must be logged in to update preferences");
            return false;
        }
        try {
            // Temporarily add userId to body as fallback
            const payload = {
                ...newPreferences,
                userId: userProfile?._id,
            };
            const response = await axios.post(
                `${apiUrl}/api/dietary-preferences/update-comprehensive`,
                payload,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success) {
                setDietaryPreferences(response.data.preferences);
                toast.success("Preferences updated successfully");
                return true;
            } else {
                toast.error(
                    response.data.message || "Failed to update preferences"
                );
                return false;
            }
        } catch (error) {
            toast.error("Error updating preferences");
            return false;
        }
    };

    // New function: Fetch all restaurants
    const fetchRestaurantList = async () => {
        try {
            const response = await axios.get(`${apiUrl}/api/restaurant/list`);
            if (response.data.success) {
                setRestaurantList(response.data.data);
            } else {
                toast.error("Error fetching restaurants");
            }
        } catch (error) {
            console.error("Error fetching restaurants:", error);
            toast.error("Error fetching restaurants");
        }
    };

    // New function: Fetch a single restaurant by ID
    const fetchRestaurantById = async (id) => {
        try {
            const response = await axios.get(`${apiUrl}/api/restaurant/${id}`);
            if (response.data.success) {
                setCurrentRestaurant(response.data.data);
            } else {
                toast.error("Error fetching restaurant details");
            }
        } catch (error) {
            toast.error("Error fetching restaurant details");
        }
    };

    // New function: Fetch foods by restaurantId
    const fetchFoodsByRestaurant = async (restaurantId) => {
        try {
            // Fetch up to 100 food items for the restaurant
            const response = await axios.get(
                `${apiUrl}/api/food/list?restaurantId=${restaurantId}&limit=100`
            );
            if (response.data.success) {
                // Replace food_list with only the restaurant's foods
                setFoodList(response.data.data);
            } else {
                toast.error("Error fetching menu");
            }
        } catch (error) {
            toast.error("Error fetching menu");
        }
    };

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            await fetchRestaurantList();
            if (localStorage.getItem("token")) {
                const storedToken = localStorage.getItem("token");
                setToken(storedToken);
                // Fetch user profile first
                try {
                    const response = await axios.get(
                        `${apiUrl}/api/user/profile`,
                        { headers: { Authorization: `Bearer ${storedToken}` } }
                    );
                    if (response.data.success) {
                        setUserProfile(response.data.user);
                    }
                } catch (error) {
                    console.log("Error fetching user profile:", error);
                }
            } else {
                // Load cart/wishlist/dietary preferences from localStorage if not logged in
                const savedCart = localStorage.getItem("cartItems");
                if (savedCart) setCartItems(JSON.parse(savedCart));
                const savedWishlist = localStorage.getItem("wishlistItems");
                if (savedWishlist) setWishlistItems(JSON.parse(savedWishlist));
                const savedPreferences =
                    localStorage.getItem("dietaryPreferences");
                if (savedPreferences)
                    setDietaryPreferences(JSON.parse(savedPreferences));
            }
        }
        loadData();
    }, []);

    // Load cart/wishlist/dietary preferences only after token is set
    useEffect(() => {
        if (token) {
            if (userProfile && userProfile._id) {
                loadCardData(token);
                loadWishlistData(token);
            }
            loadDietaryPreferences(token);
        }
    }, [token, userProfile._id]);

    const updateUserProfile = async (profileData) => {
        if (!token || !userProfile._id) {
            toast.error("You must be logged in to update your profile");
            return false;
        }
        try {
            const response = await axios.post(
                `${apiUrl}/api/user/update-profile`,
                { userId: userProfile._id, ...profileData },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success) {
                const updated = response.data.user;
                setUserProfile((prev) => {
                    const preservedId =
                        (prev && prev._id) || (updated && updated._id) || "";
                    return {
                        ...prev,
                        ...updated,
                        _id: updated && updated._id ? updated._id : preservedId,
                    };
                });
                toast.success("Profile updated successfully");
                return true;
            } else {
                toast.error(
                    response.data.message || "Failed to update profile"
                );
                return false;
            }
        } catch (error) {
            toast.error("Error updating profile");
            return false;
        }
    };

    const fetchUserProfile = async () => {
        if (!token) {
            toast.error("You must be logged in to view profile");
            return false;
        }
        try {
            const response = await axios.get(`${apiUrl}/api/user/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                const fresh = response.data.user;
                setUserProfile((prev) => {
                    const preservedId =
                        (prev && prev._id) || (fresh && fresh._id) || "";
                    return {
                        ...prev,
                        ...fresh,
                        _id: fresh && fresh._id ? fresh._id : preservedId,
                    };
                });
                return true;
            } else {
                toast.error(response.data.message || "Failed to fetch profile");
                return false;
            }
        } catch (error) {
            toast.error("Error fetching profile");
            return false;
        }
    };

    const contextValue = {
        food_list,
        setFoodList,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        wishlistItems,
        setWishlistItems,
        addToWishlist,
        removeFromWishlist,
        apiUrl,
        url: apiUrl, // Add this line so components can use 'url' for backend
        token,
        setToken,
        userProfile,
        setUserProfile,
        updateUserProfile,
        fetchUserProfile,
        dietaryPreferences,
        setDietaryPreferences,
        updateDietaryPreferences,
        getFilteredFoodList,
        restaurant_list, // New
        current_restaurant, // New
        fetchRestaurantList, // New
        fetchRestaurantById, // New
        fetchFoodsByRestaurant, // New
        fetchFoodList,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;
