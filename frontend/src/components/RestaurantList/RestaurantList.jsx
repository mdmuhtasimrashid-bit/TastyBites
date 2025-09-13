import React, { useContext, useEffect, useState } from 'react';
import { StoreContext } from '../../context/StoreContext';
import { Link } from 'react-router-dom';
import './RestaurantList.css';

const RestaurantList = () => {
  const { restaurant_list, fetchRestaurantList, url } = useContext(StoreContext);
  const [isLoading, setIsLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState({});

  useEffect(() => {
    const loadRestaurants = async () => {
      setIsLoading(true);
      await fetchRestaurantList();
      setIsLoading(false);
    };
    loadRestaurants();
  }, []);

  return (
    <div className="restaurant-list" id="restaurant-list">
      <h2>Choose a Restaurant</h2>
      <div className="restaurant-list-grid">
        {isLoading ? (
          // Loading skeleton cards
          [...Array(6)].map((_, index) => (
            <div key={index} className="restaurant-item skeleton">
              <div className="skeleton-img"></div>
              <div className="restaurant-info">
                <div className="skeleton-text"></div>
                <div className="skeleton-text"></div>
                <div className="skeleton-text"></div>
              </div>
            </div>
          ))
        ) : restaurant_list.length > 0 ? (
          restaurant_list.map((restaurant) => (
            <Link 
              key={restaurant._id} 
              to={`/restaurant/${restaurant._id}`} 
              className={`restaurant-item ${!loadedImages[restaurant._id] ? 'loading' : ''}`}
            >
              <div className="img-container">
                <div className="skeleton-img"></div>
                <img 
                  src={restaurant.image ? 
                    `${url}/uploads/${restaurant.image}` : 
                    `${url}/uploads/restaurants/placeholder.jpg`
                  } 
                  alt={restaurant.name}
                  onLoad={(e) => {
                    setLoadedImages(prev => ({ ...prev, [restaurant._id]: true }));
                  }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `${url}/uploads/restaurants/placeholder.jpg`;
                    setLoadedImages(prev => ({ ...prev, [restaurant._id]: true }));
                  }}
                  style={{ opacity: loadedImages[restaurant._id] ? 1 : 0 }}
                  loading="lazy"
                />
              </div>
              <div className="restaurant-info">
                <h3>{restaurant.name}</h3>
                <p>{restaurant.description}</p>
                <p>City: {restaurant.city} | Rating: {restaurant.rating}</p>
                <p>Cuisines: {restaurant.cuisines.join(', ')}</p>
              </div>
            </Link>
          ))
        ) : (
          <p className="no-results">No restaurants available.</p>
        )}
      </div>
    </div>
  );
};

export default RestaurantList;
