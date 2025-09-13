import React, { useContext, useState, useEffect } from 'react';
import { StoreContext } from '../../context/StoreContext';
import './Profile.css';

const Profile = () => {
  const { token, userProfile, updateUserProfile, fetchUserProfile } = useContext(StoreContext);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (token) {
      fetchUserProfile();
    }
  }, [token]);

  useEffect(() => {
    setFormData(userProfile);
  }, [userProfile]);

  if (!token) {
    return (
      <div className="profile">
        <div className="profile-container">
          <h2>Please log in to view your profile</h2>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\+]?[0-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Phone number is invalid';
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (validateForm()) {
      const success = await updateUserProfile(formData);
      if (success) {
        setIsEditing(false);
      }
    }
  };

  const handleCancel = () => {
    setFormData(userProfile);
    setErrors({});
    setIsEditing(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  return (
    <div className="profile">
      <div className="profile-container">
        <div className="profile-header">
          <h2>My Profile</h2>
          {!isEditing && (
            <button className="btn-edit" onClick={handleEdit}>
              Edit Profile
            </button>
          )}
        </div>
        
        <div className="profile-content">
          <div className="profile-section">
            <h3>Personal Information</h3>
            <div className="profile-form">
              <div className="form-group">
                <label>Name:</label>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={errors.name ? 'error' : ''}
                      placeholder="Enter your name"
                    />
                    {errors.name && <span className="error-message">{errors.name}</span>}
                  </div>
                ) : (
                  <span className="value">{userProfile.name || 'Not provided'}</span>
                )}
              </div>
              
              <div className="form-group">
                <label>Email:</label>
                {isEditing ? (
                  <div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={errors.email ? 'error' : ''}
                      placeholder="Enter your email"
                    />
                    {errors.email && <span className="error-message">{errors.email}</span>}
                  </div>
                ) : (
                  <span className="value">{userProfile.email || 'Not provided'}</span>
                )}
              </div>
              
              <div className="form-group">
                <label>Phone:</label>
                {isEditing ? (
                  <div>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={errors.phone ? 'error' : ''}
                      placeholder="Enter your phone number"
                    />
                    {errors.phone && <span className="error-message">{errors.phone}</span>}
                  </div>
                ) : (
                  <span className="value">{userProfile.phone || 'Not provided'}</span>
                )}
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h3>Contact Details</h3>
            <div className="profile-form">
              <div className="form-group">
                <label>Address:</label>
                {isEditing ? (
                  <div>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className={errors.address ? 'error' : ''}
                      placeholder="Enter your address"
                      rows="3"
                    />
                    {errors.address && <span className="error-message">{errors.address}</span>}
                  </div>
                ) : (
                  <span className="value">{userProfile.address || 'Not provided'}</span>
                )}
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>City:</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Enter your city"
                    />
                  ) : (
                    <span className="value">{userProfile.city || 'Not provided'}</span>
                  )}
                </div>
                
                <div className="form-group">
                  <label>State:</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="Enter your state"
                    />
                  ) : (
                    <span className="value">{userProfile.state || 'Not provided'}</span>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Zip Code:</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      placeholder="Enter zip code"
                    />
                  ) : (
                    <span className="value">{userProfile.zipCode || 'Not provided'}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="profile-actions">
              <button className="btn-primary" onClick={handleSave}>
                Save Changes
              </button>
              <button className="btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;