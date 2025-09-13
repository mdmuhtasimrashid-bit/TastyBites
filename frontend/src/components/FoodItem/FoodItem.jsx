import React, { useContext } from "react";
import "./FoodItem.css";
import { assets } from "../../assets/frontend_assets/assets";
import { StoreContext } from "../../context/StoreContext";
import AllergyBadge from "../AllergyBadge/AllergyBadge";

const FoodItem = ({
    id,
    name,
    price,
    description,
    image,
    discountPrice,
    discountPercentage,
    allergens = [],
    dietaryTags = [],
}) => {
    const {
        cartItems,
        addToCart,
        removeFromCart,
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        url,
        dietaryPreferences,
    } = useContext(StoreContext);

    // Check if user has any allergies that match this food item
    const hasUserAllergies =
        allergens.length > 0 &&
        dietaryPreferences?.allergies?.length > 0 &&
        allergens.some((allergen) =>
            dietaryPreferences.allergies.some(
                (userAllergy) =>
                    userAllergy
                        .toLowerCase()
                        .includes(allergen.toLowerCase()) ||
                    allergen.toLowerCase().includes(userAllergy.toLowerCase())
            )
        );

    // Check if item matches user's dietary preferences using smart name-based logic
    const matchesDietaryPrefs = (() => {
        if (!dietaryPreferences?.dietaryType?.length) return true;

        // If item has dietary tags, use them
        if (dietaryTags.length > 0) {
            return dietaryPreferences.dietaryType.some((pref) =>
                dietaryTags.includes(pref)
            );
        }

        // Fallback to smart name-based matching (same logic as in StoreContext)
        const foodName = name.toLowerCase();

        for (const preference of dietaryPreferences.dietaryType) {
            switch (preference) {
                case "vegetarian":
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
                        return true;
                    }
                    break;

                case "vegan":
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
                        return true;
                    }
                    break;

                case "gluten-free":
                    if (
                        foodName.includes("salad") ||
                        foodName.includes("rice") ||
                        foodName.includes("mushroom") ||
                        foodName.includes("cauliflower") ||
                        (foodName.includes("ice cream") &&
                            !foodName.includes("cookie"))
                    ) {
                        return true;
                    }
                    break;

                case "dairy-free":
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
                        return true;
                    }
                    break;

                case "nut-free":
                    if (
                        !foodName.includes("nut") &&
                        !foodName.includes("almond") &&
                        !foodName.includes("peanut")
                    ) {
                        return true;
                    }
                    break;

                case "halal":
                case "kosher":
                    if (
                        !foodName.includes("pork") &&
                        !foodName.includes("bacon")
                    ) {
                        return true;
                    }
                    break;

                case "keto":
                    if (
                        foodName.includes("salad") ||
                        foodName.includes("mushroom") ||
                        foodName.includes("cauliflower") ||
                        (foodName.includes("chicken") &&
                            !foodName.includes("roll"))
                    ) {
                        return true;
                    }
                    break;

                case "paleo":
                    if (
                        foodName.includes("salad") ||
                        foodName.includes("mushroom") ||
                        foodName.includes("cauliflower") ||
                        (foodName.includes("chicken") &&
                            !foodName.includes("roll"))
                    ) {
                        return true;
                    }
                    break;

                default:
                    return true;
            }
        }

        return false;
    })();

    return (
        <div
            className={`food-item ${
                !matchesDietaryPrefs ? "dietary-mismatch" : ""
            }`}
        >
            <div className="food-item-img-container">
                <img
                    className="food-item-image"
                    src={
                        image && !image.startsWith("http")
                            ? `${url}/uploads/${image}`
                            : image
                            ? image
                            : `${url}/uploads/placeholder.jpg`
                    }
                    alt={name}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `${url}/uploads/placeholder.jpg`;
                    }}
                />

                {/* Allergy Badge */}
                {hasUserAllergies && (
                    <AllergyBadge
                        allergens={allergens}
                        userAllergies={dietaryPreferences.allergies}
                        severity="warning"
                    />
                )}

                {/* Dietary Tags */}
                {dietaryTags.length > 0 && (
                    <div className="dietary-tags">
                        {dietaryTags.slice(0, 2).map((tag) => (
                            <span key={tag} className={`dietary-tag ${tag}`}>
                                {tag === "vegetarian"
                                    ? "🥬"
                                    : tag === "vegan"
                                    ? "🌱"
                                    : tag === "gluten-free"
                                    ? "🚫🌾"
                                    : tag === "dairy-free"
                                    ? "🚫🥛"
                                    : tag === "nut-free"
                                    ? "🚫🥜"
                                    : tag === "halal"
                                    ? "☪️"
                                    : tag === "kosher"
                                    ? "✡️"
                                    : tag === "keto"
                                    ? "🥑"
                                    : tag === "paleo"
                                    ? "🍖"
                                    : "✓"}
                            </span>
                        ))}
                    </div>
                )}

                {/* Wishlist Icon */}
                <img
                    className="wishlist-icon"
                    onClick={() =>
                        wishlistItems[id]
                            ? removeFromWishlist(id)
                            : addToWishlist(id)
                    }
                    src={
                        wishlistItems[id]
                            ? assets.heart_filled_icon
                            : assets.heart_icon
                    }
                    alt="wishlist"
                />

                {/* Add to Cart Controls */}
                {!cartItems[id] ? (
                    <img
                        className={`add ${
                            !matchesDietaryPrefs ? "dietary-warning" : ""
                        }`}
                        onClick={() => addToCart(id)}
                        src={assets.add_icon_white}
                        alt=""
                    />
                ) : (
                    <div className="food-item-counter">
                        <img
                            onClick={() => removeFromCart(id)}
                            src={assets.remove_icon_red}
                            alt=""
                        />
                        <p>{cartItems[id]}</p>
                        <img
                            onClick={() => addToCart(id)}
                            src={assets.add_icon_green}
                            alt=""
                        />
                    </div>
                )}
            </div>
            <div className="food-item-info">
                <div className="food-item-name-rating">
                    <p>{name}</p>
                    <img src={assets.rating_starts} alt="" />
                </div>
                <p className="food-item-desc">{description}</p>

                {allergens.length > 0 && (
                    <div className="allergen-info">
                        <span className="allergen-label">Contains:</span>
                        <span className="allergen-list">
                            {allergens.join(", ")}
                        </span>
                    </div>
                )}

                <div className="food-item-price-section">
                    {discountPrice && discountPrice < price ? (
                        <>
                            <p className="food-item-price discounted">
                                Tk {price}
                            </p>
                            <p className="food-item-discount-price">
                                Tk {discountPrice}
                            </p>
                            {discountPercentage > 0 && (
                                <span className="discount-badge">
                                    {discountPercentage}% OFF
                                </span>
                            )}
                        </>
                    ) : (
                        <p className="food-item-price">Tk {price}</p>
                    )}
                </div>

                {/* Dietary Preference Mismatch Warning */}
                {!matchesDietaryPrefs &&
                    dietaryPreferences.dietaryType.length > 0 && (
                        <div className="dietary-mismatch-warning">
                            <span>
                                ⚠️ May not match your dietary preferences
                            </span>
                        </div>
                    )}
            </div>
        </div>
    );
};

export default FoodItem;
