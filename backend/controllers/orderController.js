import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

// placing user order for frontend with different payment methods
const placeOrder = async (req, res) => {
  try {
    const { paymentMethod = 'cod', paymentDetails = {}, processingFee = 0 } = req.body;
    
  const userId = req.user?.id;
    const newOrder = new orderModel({
      userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
      payment: paymentMethod === 'cod' ? false : true, // COD is false, others are true
      paymentMethod: paymentMethod,
      paymentDetails: paymentDetails,
      processingFee: processingFee
    });
    await newOrder.save();
    
    // Clear cart data
  await userModel.findByIdAndUpdate(userId, { cartData: {} });
    
    // Update user profile with personal information from the order
    if (req.body.address) {
      const { firstName, lastName, email, phone, street, city, state, zipcode } = req.body.address;
      
      // Prepare update data for user profile
      const userUpdateData = {};
      
      // Combine firstName and lastName into name if both are provided
      if (firstName && lastName) {
        userUpdateData.name = `${firstName} ${lastName}`;
      } else if (firstName) {
        userUpdateData.name = firstName;
      }
      
      // Update other fields if provided
      if (email) userUpdateData.email = email;
      if (phone) userUpdateData.phone = phone;
      if (street) userUpdateData.address = street;
      if (city) userUpdateData.city = city;
      if (state) userUpdateData.state = state;
      if (zipcode) userUpdateData.zipCode = zipcode;
      
      // Only update if there's data to update
      if (Object.keys(userUpdateData).length > 0) {
        await userModel.findByIdAndUpdate(userId, userUpdateData);
      }
    }

    const paymentMethodMessages = {
      'cod': 'Order placed successfully with Cash on Delivery',
      'bkash_manual': 'Order placed successfully. Please complete bKash payment as instructed.',
      'default': 'Order placed successfully'
    };
    
    res.json({ 
      success: true, 
      message: paymentMethodMessages[paymentMethod] || paymentMethodMessages.default,
      orderId: newOrder._id 
    });
  } catch (error) {
    console.error("Order placement error:", error);
    res.json({ success: false, message: error?.message || "Error placing order", error });
  }
};

const verifyOrder = async (req, res) => {
  const { orderId } = req.body;
  try {
    const order = await orderModel.findById(orderId);
    if (order) {
      res.json({ success: true, message: "Order confirmed with COD" });
    } else {
      res.json({ success: false, message: "Order not found" });
    }
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error verifying order" });
  }
};

// user orders for frontend
const userOrders = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const orders = await orderModel.find({ userId });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.json({ success: false, message: "Error" });
  }
};

// Listing orders for admin pannel
const listOrders = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      const orders = await orderModel.find({});
      res.json({ success: true, data: orders });
    } else {
      res.json({ success: false, message: "You are not admin" });
    }
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error" });
  }
};

// api for updating status
const updateStatus = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      await orderModel.findByIdAndUpdate(req.body.orderId, {
        status: req.body.status,
      });
      res.json({ success: true, message: "Status Updated Successfully" });
    }else{
      res.json({ success: false, message: "You are not an admin" });
    }
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error" });
  }
};

// api for marking COD payment as received (for admin)
const markPaymentReceived = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      await orderModel.findByIdAndUpdate(req.body.orderId, {
        payment: true,
      });
      res.json({ success: true, message: "Payment marked as received" });
    } else {
      res.json({ success: false, message: "You are not an admin" });
    }
  } catch (error) {
  // error logged for debugging
    res.json({ success: false, message: "Error" });
  }
};

export { placeOrder, verifyOrder, userOrders, listOrders, updateStatus, markPaymentReceived };