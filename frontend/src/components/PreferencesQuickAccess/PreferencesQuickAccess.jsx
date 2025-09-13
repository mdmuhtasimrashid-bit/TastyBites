import React, { useContext } from 'react';
import { StoreContext } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import './PreferencesQuickAccess.css';

const PreferencesQuickAccess = () => {
  const { dietaryPreferences, token } = useContext(StoreContext);
  const navigate = useNavigate();

  if (!token) return null;

  const hasPreferences = dietaryPreferences.dietaryType.length > 0 || dietaryPreferences.allergies.length > 0;

  if (hasPreferences) return null; // Don't show if preferences are already set

  return (
    <div className="preferences-quick-access">
      <div className="preferences-prompt">
        <div className="prompt-content">
          <h3>🍽️ Personalize Your Food Experience</h3>
          <p>Set your dietary preferences and allergies to see food recommendations tailored just for you!</p>
          <button 
            className="setup-preferences-btn"
            onClick={() => navigate('/dietary-preferences')}
          >
            Set Up Preferences
          </button>
        </div>
        <div className="prompt-benefits">
          <div className="benefit-item">
            <span className="benefit-icon">🛡️</span>
            <span>Allergy protection</span>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">🎯</span>
            <span>Personalized recommendations</span>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">⚡</span>
            <span>Faster ordering</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreferencesQuickAccess;