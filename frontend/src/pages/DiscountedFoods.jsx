import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import "./DiscountedFoods.css";
import { StoreContext } from "../context/StoreContext";

const DiscountedFoods = () => {
    const { addToCart, url } = useContext(StoreContext);
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios
            .get(`${url}/api/food/discounted`)
            .then((res) => {
                setFoods(res.data.data || []);
                setLoading(false);
            })
            .catch((err) => {
                setError("Failed to fetch discounted foods");
                setLoading(false);
            });
    }, [url]);

    // Remove local addToCart, use context

    if (loading) return <div>Loading discounted foods...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div className="discounted-foods-container">
            <h2>Discounted Foods Nearing Expiry</h2>
            {foods.length === 0 ? (
                <div>No discounted foods available right now.</div>
            ) : (
                <div className="discounted-foods-list">
                    {foods.map((food) => (
                        <div key={food._id} className="discounted-food-card">
                            <img
                                src={
                                    food.imageUrl &&
                                    food.imageUrl.startsWith("http")
                                        ? food.imageUrl
                                        : food.image
                                        ? `${url}/uploads/${food.image}`
                                        : "https://via.placeholder.com/180x120/f1f1f1/666?text=No+Image"
                                }
                                alt={food.name}
                                onError={(e) => {
                                    if (
                                        e.target.src !==
                                        "https://via.placeholder.com/180x120/f1f1f1/666?text=No+Image"
                                    ) {
                                        e.target.onerror = null;
                                        e.target.src =
                                            "https://via.placeholder.com/180x120/f1f1f1/666?text=No+Image";
                                    }
                                }}
                            />
                            <div className="discounted-food-info">
                                <h3>{food.name}</h3>
                                <p>{food.description}</p>
                                <p>
                                    Expires:{" "}
                                    {food.expiryDate
                                        ? new Date(
                                              food.expiryDate
                                          ).toLocaleDateString()
                                        : "N/A"}
                                </p>
                                <p>
                                    <span className="old-price">
                                        ${food.price}
                                    </span>
                                    <span className="discount-price">
                                        ${food.discountPrice}
                                    </span>
                                </p>
                                <button onClick={() => addToCart(food)}>
                                    Add to Cart
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DiscountedFoods;
