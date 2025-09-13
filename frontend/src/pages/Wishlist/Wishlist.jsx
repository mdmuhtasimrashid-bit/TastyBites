import React, { useContext } from "react";
import "./Wishlist.css";
import { StoreContext } from "../../context/StoreContext";
import { assets } from "../../assets/frontend_assets/assets";

const Wishlist = () => {
  const {
    food_list,
    wishlistItems,
    removeFromWishlist,
    addToCart,
    cartItems,
    url
  } = useContext(StoreContext);

  const wishlistItemsList = food_list.filter(item => wishlistItems[item._id]);

  return (
    <div className="wishlist">
      <div className="wishlist-header">
        <h2>My Wishlist</h2>
        <p>{wishlistItemsList.length} items</p>
      </div>
      
      {wishlistItemsList.length === 0 ? (
        <div className="wishlist-empty">
          <img src={assets.heart_icon} alt="Empty wishlist" />
          <h3>Your wishlist is empty</h3>
          <p>Add items you love to your wishlist and find them here!</p>
        </div>
      ) : (
        <div className="wishlist-items">
          {wishlistItemsList.map((item) => (
            <div key={item._id} className="wishlist-item">
              <div className="wishlist-item-img">
                <img src={url + "/images/" + item.image} alt={item.name} />
              </div>
              <div className="wishlist-item-info">
                <h3>{item.name}</h3>
                <p className="wishlist-item-desc">{item.description}</p>
                <p className="wishlist-item-price">Tk {item.price}</p>
                <div className="wishlist-item-actions">
                  <button 
                    className="add-to-cart-btn"
                    onClick={() => addToCart(item._id)}
                  >
                    {cartItems[item._id] ? `In Cart (${cartItems[item._id]})` : "Add to Cart"}
                  </button>
                  <button 
                    className="remove-from-wishlist-btn"
                    onClick={() => removeFromWishlist(item._id)}
                  >
                    <img src={assets.heart_filled_icon} alt="Remove" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;