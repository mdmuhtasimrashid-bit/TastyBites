import userModel from "../models/userModel.js";

// add items to user wishlist
const addToWishlist = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    let wishlistData = await userData.wishlistData;
    if (!wishlistData[req.body.itemId]) {
      wishlistData[req.body.itemId] = true;
    }
    await userModel.findByIdAndUpdate(req.body.userId, { wishlistData });
    res.json({ success: true, message: "Added to Wishlist" });
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error" });
  }
};

// remove from wishlist
const removeFromWishlist = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    let wishlistData = await userData.wishlistData;
    if (wishlistData[req.body.itemId]) {
      delete wishlistData[req.body.itemId];
    }
    await userModel.findByIdAndUpdate(req.body.userId, { wishlistData });
    res.json({ success: true, message: "Removed from Wishlist" });
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error" });
  }
};

// fetch user wishlist data
const getWishlist = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    let wishlistData = await userData.wishlistData;
    res.json({ success: true, wishlistData: wishlistData });
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error" });
  }
};

export { addToWishlist, removeFromWishlist, getWishlist };