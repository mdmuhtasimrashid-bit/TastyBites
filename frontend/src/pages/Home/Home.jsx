import React, { useState, useContext, useEffect } from "react";
import "./Home.css";
import Header from "../../components/Header/Header";
import RestaurantList from "../../components/RestaurantList/RestaurantList"; // New import
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import AppDownload from "../../components/AppDownload/AppDownload";
import { StoreContext } from "../../context/StoreContext";
import { useLocation } from "react-router-dom";

const Home = () => {
    const { dietaryPreferences, food_list, setFoodList, url } =
        useContext(StoreContext);
    const location = useLocation();

    // Check for ?food=foodId or ?category=categoryName in query params
    const params = new URLSearchParams(location.search);
    const selectedFoodId = params.get("food");
    const selectedCategory = params.get("category");

    useEffect(() => {
        async function fetchFoodIfNeeded() {
            if (
                selectedFoodId &&
                !food_list.some((f) => f._id === selectedFoodId)
            ) {
                try {
                    const response = await fetch(
                        `${url}/api/food/${selectedFoodId}`
                    );
                    const data = await response.json();
                    if (response.ok && data.success && data.data) {
                        setFoodList((prev) => [...prev, data.data]);
                    } else {
                        console.error(
                            "Failed to fetch food:",
                            data.message || "Unknown error"
                        );
                    }
                } catch (err) {
                    console.error("Error fetching food item:", err);
                }
            }
        }
        fetchFoodIfNeeded();
    }, [selectedFoodId, food_list, setFoodList, url]);

    return (
        <div>
            <Header />
            {selectedFoodId ? (
                <div style={{ marginTop: "2rem" }}>
                    <h2 style={{ textAlign: "center" }}>Search Result</h2>
                    <div style={{ display: "flex", justifyContent: "center" }}>
                        <div style={{ maxWidth: 600, width: "100%" }}>
                            <FoodDisplay
                                selectedFoodId={selectedFoodId}
                                showAllItems={false}
                            />
                        </div>
                    </div>
                </div>
            ) : selectedCategory ? (
                <div style={{ marginTop: "2rem" }}>
                    <h2 style={{ textAlign: "center" }}>
                        Category: {selectedCategory}
                    </h2>
                    <FoodDisplay
                        category={selectedCategory}
                        showAllItems={true}
                    />
                </div>
            ) : (
                <RestaurantList />
            )}
            <AppDownload />
        </div>
    );
};

export default Home;
