import React, { useEffect, useState, useContext } from "react";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import "./Discounts.css";

const Discounts = () => {
    const [foods, setFoods] = useState([]);
    const { addToCart, url } = useContext(StoreContext);
    useEffect(() => {
        axios
            .get(`${url}/api/food/discounted`)
            .then((res) => {
                if (res.data.success) setFoods(res.data.data);
            })
            .catch((err) => {
                console.error("Error fetching discounted foods:", err);
            });
    }, [url]);
    return (
        <div className="discounts-page">
            <h2 className="discounts-title">🔥 Discounted Foods</h2>
            <div className="discount-grid">
                {foods.length === 0 ? (
                    <p className="discounts-empty">
                        No discounted foods available.
                    </p>
                ) : (
                    foods.map((food) => (
                        <div key={food._id} className="discount-food-card">
                            <img
                                className="discount-food-img"
                                src={
                                    food.imageUrl &&
                                    food.imageUrl.startsWith("http")
                                        ? food.imageUrl
                                        : food.image
                                        ? `${url}/uploads/${food.image}`
                                        : "https://via.placeholder.com/140x140/f1f1f1/666?text=No+Image"
                                }
                                alt={food.name}
                                onError={(e) => {
                                    if (
                                        e.target.src !==
                                        "https://via.placeholder.com/140x140/f1f1f1/666?text=No+Image"
                                    ) {
                                        e.target.onerror = null;
                                        e.target.src =
                                            "https://via.placeholder.com/140x140/f1f1f1/666?text=No+Image";
                                    }
                                }}
                            />
                            <h3 className="discount-food-name">{food.name}</h3>
                            {food.restaurantName && (
                                <p className="discount-food-restaurant">
                                    From: <b>{food.restaurantName}</b>
                                </p>
                            )}
                            {food.rating && (
                                <p className="discount-food-rating">
                                    ⭐ {food.rating}
                                </p>
                            )}
                            {food.expiryDate && (
                                <p className="discount-food-expiry">
                                    Expires:{" "}
                                    {new Date(
                                        food.expiryDate
                                    ).toLocaleDateString()}
                                </p>
                            )}
                            <p className="discount-food-original">
                                Original: ${food.price}
                            </p>
                            <p className="discount-food-price">
                                Now: ${food.discountPrice}{" "}
                                <span className="discount-food-percentage">
                                    ({food.discountPercentage}% off)
                                </span>
                            </p>
                            <button
                                className="discount-add-btn"
                                onClick={() => addToCart(food)}
                            >
                                Add to Cart
                            </button>
                            <span className="discount-badge">
                                Save {food.discountPercentage}%
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Discounts;
