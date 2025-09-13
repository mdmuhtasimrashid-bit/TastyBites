import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar/Navbar";
import { Route, Routes } from "react-router-dom";
import Discounts from "./pages/Discounts";
import DonateSurplus from "./pages/DonateSurplus";
import CharityDonations from "./pages/CharityDonations";
import Home from "./pages/Home/Home";
import Cart from "./pages/Cart/Cart";
import PlaceOrder from "./pages/PlaceOrder/PlaceOrder";
import Footer from "./components/Footer/Footer";
import LoginPopup from "./components/LoginPopup/LoginPopup";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Verify from "./pages/Verify/Verify";
import MyOrders from "./pages/MyOrders/MyOrders";
import Profile from "./pages/Profile/Profile";
import Wishlist from "./pages/Wishlist/Wishlist";
import DietaryPreferences from "./pages/DietaryPreferences/DietaryPreferences";
import ThankYou from "./pages/ThankYou/ThankYou";
import RestaurantDetail from "./pages/RestaurantDetail/RestaurantDetail"; // New import
import JobsPage from "./pages/JobsPage";

const App = () => {
    const [showLogin, setShowLogin] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate checking if the app is ready
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 100);

        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <div
                style={{
                    minHeight: "100vh",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#fff",
                }}
            >
                Loading...
            </div>
        );
    }

    return (
        <>
            {showLogin && <LoginPopup setShowLogin={setShowLogin} />}
            <div className="app">
                <Navbar setShowLogin={setShowLogin} />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/order" element={<PlaceOrder />} />
                    <Route path="/verify" element={<Verify />} />
                    <Route path="/myorders" element={<MyOrders />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route
                        path="/dietary-preferences"
                        element={<DietaryPreferences />}
                    />
                    <Route path="/discounts" element={<Discounts />} />
                    <Route path="/thank-you" element={<ThankYou />} />
                    <Route
                        path="/restaurant/:id"
                        element={<RestaurantDetail />}
                    />
                    <Route path="/donate-surplus" element={<DonateSurplus />} />
                    <Route
                        path="/charity-donations"
                        element={<CharityDonations />}
                    />
                    <Route path="/jobs" element={<JobsPage />} />
                </Routes>
            </div>
            <Footer />
            <ToastContainer
                position="top-center"
                autoClose={3000}
                hideProgressBar={false}
            />
        </>
    );
};

export default App;
