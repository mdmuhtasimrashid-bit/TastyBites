import React, { useContext, useEffect, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom'

const PlaceOrder = () => {
  const navigate= useNavigate();

  const { getTotalCartAmount, token, food_list, cartItems, url } =
    useContext(StoreContext);
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cod');
  const [paymentDetails, setPaymentDetails] = useState({
    transactionId: '',
    phoneNumber: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const onPaymentDetailChange = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setPaymentDetails((prev) => ({ ...prev, [name]: value }));
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await axios.get(url + "/api/payment/enabled");
      if (response.data.success) {
        setPaymentMethods(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      let orderItems = [];
      food_list.forEach((item) => {
        if (cartItems[item._id] > 0) {
          let itemInfo = { ...item, quantity: cartItems[item._id] };
          orderItems.push(itemInfo);
        }
      });
      if (orderItems.length === 0) {
        toast.error("No items in cart!");
        setLoading(false);
        return;
      }
      let orderData = {
        address: data,
        items: orderItems,
        amount: getTotalCartAmount() + 2,
        paymentMethod: selectedPaymentMethod,
        paymentDetails: paymentDetails
      };
  let response = await axios.post(url + "/api/order/place", orderData, { headers: { Authorization: `Bearer ${token}` } });
      if (response.data.success) {
        toast.success(response.data.message);
        navigate(`/thank-you?orderId=${response.data.orderId}`);
      } else {
        toast.error("Order failed: " + (response.data.message || JSON.stringify(response.data)));
      }
    } catch (error) {
      toast.error("Order failed: " + (error?.response?.data?.message || error.message));
      console.error("Order error:", error);
    }
    setLoading(false);
  };

  useEffect(()=>{
    if(!token){
      toast.error("Please Login first")
      navigate("/cart")
    }
    else if(getTotalCartAmount()===0){
      toast.error("Please Add Items to Cart");
      navigate("/cart")
    } else {
      fetchPaymentMethods();
    }
  },[token])
  return (
  <form className="place-order" onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input
            required
            name="firstName"
            value={data.firstName}
            onChange={onChangeHandler}
            type="text"
            placeholder="First name"
          />
          <input
            required
            name="lastName"
            value={data.lastName}
            onChange={onChangeHandler}
            type="text"
            placeholder="Last name"
          />
        </div>
        <input
          required
          name="email"
          value={data.email}
          onChange={onChangeHandler}
          type="text"
          placeholder="Email Address"
        />
        <input
          required
          name="street"
          value={data.street}
          onChange={onChangeHandler}
          type="text"
          placeholder="Street"
        />
        <div className="multi-fields">
          <input
            required
            name="city"
            value={data.city}
            onChange={onChangeHandler}
            type="text"
            placeholder="City"
          />
          <input
            required
            name="state"
            value={data.state}
            onChange={onChangeHandler}
            type="text"
            placeholder="State"
          />
        </div>
        <div className="multi-fields">
          <input
            required
            name="zipcode"
            value={data.zipcode}
            onChange={onChangeHandler}
            type="text"
            placeholder="Zip Code"
          />
          <input
            required
            name="country"
            value={data.country}
            onChange={onChangeHandler}
            type="text"
            placeholder="Country"
          />
        </div>
        <input
          required
          name="phone"
          value={data.phone}
          onChange={onChangeHandler}
          type="text"
          placeholder="Phone"
        />
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotals</p>
              <p>${getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>${getTotalCartAmount() === 0 ? 0 : 2}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>
                ${getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}
              </b>
            </div>
          </div>
          
          {/* Payment Method Selection */}
          <div className="payment-methods">
            <h3>Select Payment Method</h3>
            {paymentMethods.map((method) => (
              <div key={method._id} className="payment-method-option">
                <label>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.name}
                    checked={selectedPaymentMethod === method.name}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  />
                  <span className="payment-method-info">
                    <span className="payment-icon">{method.icon}</span>
                    <span className="payment-name">{method.displayName}</span>
                  </span>
                </label>
                <p className="payment-description">{method.description}</p>
                {method.instructions && (
                  <p className="payment-instructions">{method.instructions}</p>
                )}
              </div>
            ))}
          </div>

          {/* Payment Details for bKash */}
          {selectedPaymentMethod === 'bkash_manual' && (
            <div className="payment-details">
              <h4>bKash Payment Details</h4>
              <input
                type="text"
                name="transactionId"
                value={paymentDetails.transactionId}
                onChange={onPaymentDetailChange}
                placeholder="Transaction ID (after payment)"
              />
              <input
                type="text"
                name="phoneNumber"
                value={paymentDetails.phoneNumber}
                onChange={onPaymentDetailChange}
                placeholder="Your bKash number"
              />
              <textarea
                name="notes"
                value={paymentDetails.notes}
                onChange={onPaymentDetailChange}
                placeholder="Additional notes (optional)"
                rows="3"
              />
            </div>
          )}
          
          <button type="submit">PLACE ORDER</button>
          {loading && <p style={{color:'orange'}}>Placing order, please wait...</p>}
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;