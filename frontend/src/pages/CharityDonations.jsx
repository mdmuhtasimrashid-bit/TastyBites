import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./CharityDonations.css";
import { StoreContext } from "../context/StoreContext";

const CharityDonations = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { token, url } = useContext(StoreContext);

    useEffect(() => {
        if (!token) {
            setError("Please login to view donations");
            return;
        }
        setLoading(true);
        setError(null);

        axios
            .get(`${url}/api/donation/all`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => {
                if (res.data.success) {
                    setDonations(res.data.donations);
                } else {
                    setError(res.data.message || "Failed to fetch donations");
                }
            })
            .catch((err) => {
                if (err.response?.status === 401) {
                    setError("Session expired. Please login again.");
                } else {
                    setError(
                        err.response?.data?.message ||
                            "Error fetching all donations."
                    );
                }
            })
            .finally(() => setLoading(false));
    }, [token, url]);

    return (
        <div className="charity-donations-container">
            <h2>Incoming Donations</h2>
            {loading && <p className="loading-message">Loading donations...</p>}
            {error && <p className="error-message">{error}</p>}
            {!loading && !error && donations.length === 0 ? (
                <p className="no-donations-message">No donations yet.</p>
            ) : null}
            {!loading && !error && donations.length > 0 && (
                <div className="donations-grid">
                    {donations.map((d) => (
                        <div key={d._id} className="donation-card">
                            {d.restaurantId ? (
                                <Link to={`/restaurant/${d.restaurantId._id}`}>
                                    <h3>{d.restaurantId.name}</h3>
                                </Link>
                            ) : (
                                <h3>Unknown Restaurant</h3>
                            )}
                            <p>
                                <strong>Charity:</strong> {d.charityId?.name || "Unknown Charity"}
                            </p>
                            <p>
                                <strong>Date:</strong> {new Date(d.createdAt).toLocaleString()}
                            </p>
                            <h4>Foods:</h4>
                            <ul className="food-items-list">
                                {d.foodItems.map((fi) => (
                                    <li key={fi._id}>
                                        {fi.foodId?.name || "Food"} (x{fi.quantity})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CharityDonations;
