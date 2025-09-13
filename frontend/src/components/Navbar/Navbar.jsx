import React, { useContext, useState, useRef, useEffect } from "react";
import "./Navbar.css";
import { assets } from "../../assets/frontend_assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import SearchResults from "../SearchResults/SearchResults";

const Navbar = ({ setShowLogin }) => {
  // Removed unused menu state for cleaner code
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);
  const searchRef = useRef(null);
  const { getTotalCartAmount, token, setToken, wishlistItems, url } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchResults(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    if (!query.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const searchUrl = `${url}/api/search/suggestions?q=${encodeURIComponent(query)}`;
        const response = await fetch(searchUrl);
        const data = await response.json();
        if (response.ok && data.success) {
          setSearchResults(data.data);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    }, 500);
  };

  const handleSearchSelect = (item) => {
    setSearchResults(null);
    setSearchQuery("");
    if (item.type === 'category') {
      navigate(`/?category=${encodeURIComponent(item.value)}`);
    } else {
      navigate(`/?food=${encodeURIComponent(item._id)}`, { replace: true });
      const foodDisplay = document.getElementById('food-display');
      if (foodDisplay) {
        foodDisplay.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("dietaryPreferences");
    setToken("");
    toast.success("Logout Successfully");
    navigate("/");
  };

  return (
    <div className="navbar">
      <Link to="/">
        <img src={assets.logo} alt="" className="logo" />
      </Link>
      <nav className="navbar-links">
      </nav>
      <ul className="navbar-menu">
    <Link to="/" className="active">home</Link>
    <Link to="/discounts">Discounts</Link>
    <Link to="/jobs">Jobs</Link>
    <a href='#app-download'>mobile-app</a>
    <a href="#footer">contact us</a>
      </ul>
      <div className="navbar-right">
        <div ref={searchRef} className="search-container">
          <img src={assets.search_icon} alt="Search" className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search foods or categories..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {isSearching && <div className="search-loading">Searching...</div>}
          {searchResults && <SearchResults results={searchResults} onSelect={handleSearchSelect} url={url} />}
        </div>
        <div className="navbar-search-icon">
          <Link to="/wishlist">
            <img src={assets.heart_icon} alt="Wishlist" />
          </Link>
          <div className={wishlistItems && Object.keys(wishlistItems).length > 0 ? "dot" : ""}></div>
        </div>
        <div className="navbar-search-icon">
          <Link to="/cart">
            <img src={assets.basket_icon} alt="" />
          </Link>
          <div className={getTotalCartAmount && getTotalCartAmount() === 0 ? "" : "dot"}></div>
        </div>
        {!token ? (
          <button onClick={() => setShowLogin(true)}>sign in</button>
        ) : (
          <div className="navbar-profile">
            <img src={assets.profile_icon} alt="" />
            <ul className="nav-profile-dropdown">
              <li onClick={() => navigate('/profile')}>
                <img src={assets.profile_icon} alt="" />
                <p>Profile</p>
              </li>
              <li onClick={() => navigate('/dietary-preferences')}>
                <img src={assets.profile_icon} alt="" />
                <p>Dietary Preferences</p>
              </li>
              <li onClick={() => navigate('/wishlist')}>
                <img src={assets.bag_icon} alt="" />
                <p>Wishlist</p>
              </li>
              <li onClick={() => navigate('/myorders')}>
                <img src={assets.bag_icon} alt="" />
                <p>Orders</p>
              </li>
              <hr />
              <li onClick={logout}>
                <img src={assets.logout_icon} alt="" />
                <p>Logout</p>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
