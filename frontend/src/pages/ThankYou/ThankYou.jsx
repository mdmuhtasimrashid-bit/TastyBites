import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './ThankYou.css';
import { assets } from '../../assets/frontend_assets/assets';

const ThankYou = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    // Redirect to home page after 10 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handleGoHome = () => {
    navigate('/');
  };

  const handleViewOrders = () => {
    navigate('/myorders');
  };

  return (
    <div className="thank-you">
      <div className="thank-you-container">
        <div className="thank-you-icon">
          <div className="success-checkmark">
            <div className="check-icon">
              <span className="icon-line line-tip"></span>
              <span className="icon-line line-long"></span>
              <div className="icon-circle"></div>
              <div className="icon-fix"></div>
            </div>
          </div>
        </div>
        
        <h1>Thank You for Your Order!</h1>
        
        <div className="order-info">
          <p className="success-message">
            Your order has been placed successfully and is being processed.
          </p>
          
          {orderId && (
            <div className="order-details">
              <p><strong>Order ID:</strong> <span className="order-id">{orderId}</span></p>
            </div>
          )}
          
          <div className="next-steps">
            <h3>What's Next?</h3>
            <ul>
              <li>📧 You'll receive an email confirmation shortly</li>
              <li>👨‍🍳 Our kitchen team will start preparing your order</li>
              <li>🚚 You'll be notified when your order is out for delivery</li>
              <li>🍽️ Enjoy your delicious meal!</li>
            </ul>
          </div>
        </div>
        
        <div className="action-buttons">
          <button className="btn-primary" onClick={handleGoHome}>
            Continue Shopping
          </button>
          <button className="btn-secondary" onClick={handleViewOrders}>
            View My Orders
          </button>
        </div>
        
        <div className="auto-redirect">
          <p>Redirecting to home page in <span className="countdown">{countdown}</span> seconds...</p>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;