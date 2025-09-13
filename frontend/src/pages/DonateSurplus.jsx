import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { StoreContext } from "../context/StoreContext";
import "./DonateSurplus.css";

const DonateSurplus = () => {
    const {
        url,
        token,
        userProfile,
        food_list,
        setFoodList,
        fetchFoodList,
    } = useContext(StoreContext);
    const [charities, setCharities] = useState([]);
    const [selectedCharity, setSelectedCharity] = useState("");
    const [selectedFoods, setSelectedFoods] = useState({});
    const [message, setMessage] = useState("");
    const [donations, setDonations] = useState([]);

    const fetchDonations = async () => {
        if (userProfile && userProfile.restaurantId) {
            const response = await axios.get(`${url}/api/donation/restaurant/${userProfile.restaurantId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.success) {
                setDonations(response.data.donations);
            }
        }
    };

    useEffect(() => {
        axios.get("/api/donation/charities").then((res) => {
            if (res.data.success) setCharities(res.data.charities);
        });
        fetchDonations();
    }, [userProfile]);

    const handleFoodSelect = (foodId, quantity) => {
        setSelectedFoods((prev) => ({ ...prev, [foodId]: quantity }));
    };

    const handleDonate = async () => {
        if (!selectedCharity || Object.keys(selectedFoods).length === 0) {
            setMessage("Select a charity and at least one food item.");
            return;
        }
        const foodItems = Object.entries(selectedFoods).map(
            ([foodId, quantity]) => ({ foodId, quantity })
        );
        const payload = {
            restaurantId: userProfile.restaurantId,
            foodItems,
            charityId: selectedCharity,
        };
        console.log("Donation payload:", payload); // Debug log
        try {
            const res = await axios.post("/api/donation/donate", payload, {
                headers: { Authorization: `Bearer ${token}` },
            });
            console.log("Donation response:", res.data); // Debug log
            if (res.data.success) {
                setMessage("Donation successful!");
                setSelectedFoods({});
                setSelectedCharity("");
                fetchDonations();
            } else {
                setMessage("Donation failed.");
            }
        } catch (err) {
            setMessage("Donation failed.");
            console.log("Donation error:", err); // Debug log
        }
    };

    const handleMarkAsSurplus = async (foodId) => {
        console.log("Marking food as surplus:", foodId);
        console.log("Token:", token);
        console.log("URL:", url);

        try {
            const response = await axios.put(
                `${url}/api/food/${foodId}`,
                { isSurplus: true },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            console.log("Response:", response.data);

            if (response.data.success) {
                setMessage(`Food item marked as surplus.`);
                console.log(
                    "Before fetchFoodList - food_list length:",
                    food_list.length
                );
                await fetchFoodList(); // Wait for the refresh to complete
                console.log("After fetchFoodList called");

                // Also update the local state immediately for instant feedback
                setFoodList((prevList) =>
                    prevList.map((food) =>
                        food._id === foodId
                            ? { ...food, isSurplus: true }
                            : food
                    )
                );
            } else {
                setMessage(
                    `Failed to mark as surplus: ${
                        response.data.message || "Unknown error"
                    }`
                );
            }
        } catch (error) {
            console.error("Full error object:", error);
            console.error("Error response:", error.response?.data);
            setMessage(
                `Error marking as surplus: ${
                    error.response?.data?.message || error.message
                }`
            );
        }
    };

    // Filter surplus foods (example: nearing expiry)
    const surplusFoods = food_list.filter(
        (f) =>
            f.isSurplus ||
            (f.expiryDate &&
                new Date(f.expiryDate) <
                    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000))
    );

    return (
        <div className="donate-surplus-container">
            <h2>Donate Surplus Food to Charity</h2>
            <div>
                <label>Select Charity:</label>
                <select
                    value={selectedCharity}
                    onChange={(e) => setSelectedCharity(e.target.value)}
                >
                    <option value="">--Select--</option>
                    {charities.map((c) => (
                        <option key={c._id} value={c._id}>
                            {c.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <h3>Surplus Foods</h3>
                {surplusFoods.length === 0 ? (
                    <p>No surplus foods available.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {surplusFoods.map((f) => (
                                <tr key={f._id}>
                                    <td>{f.name}</td>
                                    <td>
                                        <input
                                            type="number"
                                            min={0}
                                            value={selectedFoods[f._id] || ""}
                                            onChange={(e) =>
                                                handleFoodSelect(
                                                    f._id,
                                                    Number(e.target.value)
                                                )
                                            }
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            <button onClick={handleDonate}>Donate</button>
            {message && <p>{message}</p>}
            <div>
                <h3>All Restaurant Foods</h3>
                {food_list.filter(
                    (f) => userProfile && f.restaurant === userProfile.restaurantId
                ).length === 0 ? (
                    <p>No foods found for your restaurant.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {food_list
                                .filter(
                                    (f) =>
                                        userProfile && f.restaurant ===
                                        userProfile.restaurantId
                                )
                                .map((f) => (
                                    <tr key={f._id}>
                                        <td>{f.name}</td>
                                        <td>
                                            {!f.isSurplus && (
                                                <button
                                                    onClick={() =>
                                                        handleMarkAsSurplus(
                                                            f._id
                                                        )
                                                    }
                                                >
                                                    Mark as Surplus
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                )}
            </div>
            <div>
                <h3>Recent Donations</h3>
                {donations.length === 0 ? (
                    <p>No recent donations.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Restaurant</th>
                                <th>Charity</th>
                                <th>Date</th>
                                <th>Items</th>
                            </tr>
                        </thead>
                        <tbody>
                            {donations.map((donation) => (
                                <tr key={donation._id}>
                                    <td>{donation.restaurantId ? donation.restaurantId.name : 'Unknown'}</td>
                                    <td>{donation.charityId.name}</td>
                                    <td>{new Date(donation.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <ul>
                                            {donation.foodItems.map((item) => (
                                                <li key={item._id}>
                                                    {item.foodId ? item.foodId.name : 'Unknown Food'} - {item.quantity}
                                                </li>
                                            ))}
                                        </ul>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default DonateSurplus;
