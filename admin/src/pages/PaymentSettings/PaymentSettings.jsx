import React, { useState, useEffect } from 'react';
import './PaymentSettings.css';
import axios from 'axios';
import { toast } from 'react-toastify';

const PaymentSettings = ({ url }) => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingMethod, setEditingMethod] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    description: '',
    type: 'cash_on_delivery',
    processingFee: 0,
    minAmount: 0,
    maxAmount: '',
    instructions: '',
    icon: '',
    sortOrder: 0
  });

  // Fetch all payment methods
  const fetchPaymentMethods = async () => {
    try {
      const response = await axios.get(`${url}/api/payment/admin/all`);
      if (response.data.success) {
        setPaymentMethods(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      toast.error('Failed to fetch payment methods');
    } finally {
      setLoading(false);
    }
  };

  // Initialize default payment methods
  const initializeDefaults = async () => {
    try {
      const response = await axios.post(`${url}/api/payment/admin/initialize`);
      if (response.data.success) {
        toast.success(response.data.message);
        fetchPaymentMethods();
      }
    } catch (error) {
      console.error('Error initializing payment methods:', error);
      toast.error('Failed to initialize payment methods');
    }
  };

  // Toggle payment method status
  const toggleStatus = async (id) => {
    try {
      const response = await axios.patch(`${url}/api/payment/admin/${id}/toggle`);
      if (response.data.success) {
        toast.success(response.data.message);
        fetchPaymentMethods();
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('Failed to update status');
    }
  };

  // Delete payment method
  const deleteMethod = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment method?')) {
      try {
        const response = await axios.delete(`${url}/api/payment/admin/${id}`);
        if (response.data.success) {
          toast.success('Payment method deleted successfully');
          fetchPaymentMethods();
        }
      } catch (error) {
        console.error('Error deleting payment method:', error);
        toast.error('Failed to delete payment method');
      }
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Save payment method (create or update)
  const saveMethod = async (e) => {
    e.preventDefault();
    try {
      let response;
      if (editingMethod) {
        response = await axios.put(`${url}/api/payment/admin/${editingMethod._id}`, formData);
      } else {
        response = await axios.post(`${url}/api/payment/admin/create`, formData);
      }
      
      if (response.data.success) {
        toast.success(response.data.message);
        resetForm();
        fetchPaymentMethods();
      }
    } catch (error) {
      console.error('Error saving payment method:', error);
      toast.error('Failed to save payment method');
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      displayName: '',
      description: '',
      type: 'cash_on_delivery',
      processingFee: 0,
      minAmount: 0,
      maxAmount: '',
      instructions: '',
      icon: '',
      sortOrder: 0
    });
    setEditingMethod(null);
    setShowAddForm(false);
  };

  // Edit payment method
  const editMethod = (method) => {
    setFormData({
      name: method.name,
      displayName: method.displayName,
      description: method.description,
      type: method.type,
      processingFee: method.processingFee,
      minAmount: method.minAmount,
      maxAmount: method.maxAmount || '',
      instructions: method.instructions,
      icon: method.icon,
      sortOrder: method.sortOrder
    });
    setEditingMethod(method);
    setShowAddForm(true);
  };

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  if (loading) {
    return <div className="loading">Loading payment methods...</div>;
  }

  return (
    <div className="payment-settings">
      <div className="payment-settings-header">
        <h2>Payment Settings</h2>
        <div className="header-actions">
          <button 
            className="btn-initialize" 
            onClick={initializeDefaults}
            disabled={paymentMethods.length > 0}
          >
            Initialize Defaults
          </button>
          <button 
            className="btn-add" 
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? 'Cancel' : 'Add Payment Method'}
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="payment-form">
          <h3>{editingMethod ? 'Edit Payment Method' : 'Add New Payment Method'}</h3>
          <form onSubmit={saveMethod}>
            <div className="form-row">
              <div className="form-group">
                <label>Name (ID):</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., cod, bkash_manual"
                />
              </div>
              <div className="form-group">
                <label>Display Name:</label>
                <input
                  type="text"
                  name="displayName"
                  value={formData.displayName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Cash on Delivery"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                placeholder="Brief description of the payment method"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Type:</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="cash_on_delivery">Cash on Delivery</option>
                  <option value="mobile_banking">Mobile Banking</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div className="form-group">
                <label>Icon (Emoji):</label>
                <input
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  placeholder="💵"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Processing Fee:</label>
                <input
                  type="number"
                  name="processingFee"
                  value={formData.processingFee}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Min Amount:</label>
                <input
                  type="number"
                  name="minAmount"
                  value={formData.minAmount}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Max Amount:</label>
                <input
                  type="number"
                  name="maxAmount"
                  value={formData.maxAmount}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="Leave empty for no limit"
                />
              </div>
              <div className="form-group">
                <label>Sort Order:</label>
                <input
                  type="number"
                  name="sortOrder"
                  value={formData.sortOrder}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Instructions:</label>
              <textarea
                name="instructions"
                value={formData.instructions}
                onChange={handleInputChange}
                placeholder="Instructions for customers using this payment method"
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-save">
                {editingMethod ? 'Update' : 'Create'} Payment Method
              </button>
              <button type="button" className="btn-cancel" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="payment-methods-list">
        <h3>Payment Methods ({paymentMethods.length})</h3>
        {paymentMethods.length === 0 ? (
          <div className="no-methods">
            <p>No payment methods found. Click "Initialize Defaults" to create default payment methods.</p>
          </div>
        ) : (
          <div className="methods-grid">
            {paymentMethods.map((method) => (
              <div key={method._id} className={`method-card ${!method.isEnabled ? 'disabled' : ''}`}>
                <div className="method-header">
                  <div className="method-info">
                    <span className="method-icon">{method.icon}</span>
                    <div>
                      <h4>{method.displayName}</h4>
                      <span className="method-type">{method.type}</span>
                    </div>
                  </div>
                  <div className="method-status">
                    <span className={`status-badge ${method.isEnabled ? 'enabled' : 'disabled'}`}>
                      {method.isEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
                
                <p className="method-description">{method.description}</p>
                
                <div className="method-details">
                  <div className="detail-item">
                    <span>Processing Fee:</span>
                    <span>${method.processingFee}</span>
                  </div>
                  <div className="detail-item">
                    <span>Min Amount:</span>
                    <span>${method.minAmount}</span>
                  </div>
                  {method.maxAmount && (
                    <div className="detail-item">
                      <span>Max Amount:</span>
                      <span>${method.maxAmount}</span>
                    </div>
                  )}
                  <div className="detail-item">
                    <span>Sort Order:</span>
                    <span>{method.sortOrder}</span>
                  </div>
                </div>
                
                {method.instructions && (
                  <div className="method-instructions">
                    <strong>Instructions:</strong>
                    <p>{method.instructions}</p>
                  </div>
                )}
                
                <div className="method-actions">
                  <button 
                    className="btn-edit" 
                    onClick={() => editMethod(method)}
                  >
                    Edit
                  </button>
                  <button 
                    className={`btn-toggle ${method.isEnabled ? 'disable' : 'enable'}`}
                    onClick={() => toggleStatus(method._id)}
                  >
                    {method.isEnabled ? 'Disable' : 'Enable'}
                  </button>
                  <button 
                    className="btn-delete" 
                    onClick={() => deleteMethod(method._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSettings;