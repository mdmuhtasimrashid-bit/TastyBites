import React from "react";
import { Link } from "react-router-dom";
import "./Header.css";

const Header = () => {
    return (
        <div className="header">
            <div className="header-contents">
                <h2> Order your food here</h2>
                <p>
                    Choose from a diverse menu featuring a delectable array of
                    dishes crafted with the finest ingredients and elevate your
                    dining experience,one delicious meal at a time.
                </p>
                <div className="header-btn-group">
                    <Link to="/donate-surplus" className="header-donate-btn">
                        🍲 Donate Surplus
                    </Link>
                    <Link
                        to="/charity-donations"
                        className="header-charity-btn"
                    >
                        🎁 Charity Donations
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Header;
