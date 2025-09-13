import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category, showAllItems = false, selectedFoodId }) => {
    const { getFilteredFoodList, food_list, dietaryPreferences } =
        useContext(StoreContext);

    // Defensive: ensure lists are always arrays
    const safeFoodList = Array.isArray(food_list) ? food_list : [];

    // Determine which food list to use
    const getFoodListToDisplay = () => {
        let list;
        if (showAllItems) {
            // Explicitly show all items when requested
            list = safeFoodList;
        } else if (
            dietaryPreferences &&
            Array.isArray(dietaryPreferences.dietaryType) &&
            dietaryPreferences.dietaryType.length > 0 &&
            typeof getFilteredFoodList === "function"
        ) {
            // Apply dietary filtering when user has preferences
            const filtered = getFilteredFoodList();
            list = Array.isArray(filtered) ? filtered : [];
            console.log(
                `🔍 Dietary filtering applied: ${dietaryPreferences.dietaryType.join(
                    ", "
                )} - ${list.length} items found`
            );
        } else {
            // No preferences or filtering function, show all
            list = safeFoodList;
            console.log(
                `📋 No dietary filtering applied - showing all ${list.length} items`
            );
        }

        // If selectedFoodId is present, filter to show only that item
        if (selectedFoodId) {
            list = list.filter((item) => item && item._id === selectedFoodId);
        }
        return list;
    };

    const foodListToDisplay = Array.isArray(getFoodListToDisplay())
        ? getFoodListToDisplay()
        : [];

    return (
        <div className="food-display" id="food-display">
            <div className="food-display-header">
                <div className="header-title-row">
                    <h2>
                        {selectedFoodId
                            ? "Selected Item"
                            : "Top dishes near you"}
                    </h2>
                    {selectedFoodId && (
                        <button
                            className="show-all-btn"
                            onClick={() => {
                                window.history.pushState({}, "", "/");
                                window.location.reload();
                            }}
                        >
                            Show All Items
                        </button>
                    )}
                </div>

                {/* Show active filter info */}
                {!showAllItems &&
                    !selectedFoodId &&
                    dietaryPreferences?.dietaryType?.length > 0 && (
                        <div className="filter-info">
                            <span className="filter-active-text">
                                🎯 Showing items for:{" "}
                                {dietaryPreferences.dietaryType.join(", ")}
                            </span>
                        </div>
                    )}

                {/* Allergy Warning */}
                {dietaryPreferences?.allergies?.length > 0 && (
                    <div className="allergy-warning-banner">
                        <span className="warning-icon">⚠️</span>
                        <div className="warning-content">
                            <strong>Allergy Alert Active:</strong> We'll warn
                            you about items containing:{" "}
                            {dietaryPreferences.allergies
                                .slice(0, 3)
                                .join(", ")}
                            {dietaryPreferences.allergies.length > 3 &&
                                ` and ${
                                    dietaryPreferences.allergies.length - 3
                                } more`}
                        </div>
                    </div>
                )}
            </div>

            <div className="food-display-list">
                {foodListToDisplay.length === 0 ? (
                    <div className="no-items-message">
                        <h3>
                            {selectedFoodId
                                ? "Food item not found."
                                : "No menu items found for this restaurant."}
                        </h3>
                        <p>
                            {selectedFoodId
                                ? "The requested item may no longer be available."
                                : "Please check back later or try another restaurant."}
                        </p>
                    </div>
                ) : (
                    foodListToDisplay.map((item, index) => {
                        // If selectedFoodId is provided, show that item regardless of category
                        // Otherwise, apply category filtering
                        if (
                            selectedFoodId ||
                            category === "All" ||
                            !item.category ||
                            category === item.category
                        ) {
                            return (
                                <FoodItem
                                    key={index}
                                    id={item._id}
                                    name={item.name}
                                    description={item.description}
                                    price={item.price}
                                    discountPrice={item.discountPrice}
                                    discountPercentage={item.discountPercentage}
                                    image={item.image}
                                    allergens={item.allergens || []}
                                    dietaryTags={item.dietaryTags || []}
                                />
                            );
                        }
                        return null;
                    })
                )}
            </div>
        </div>
    );
};

export default FoodDisplay;
