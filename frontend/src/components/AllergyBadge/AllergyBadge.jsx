import React from 'react';
import './AllergyBadge.css';

const AllergyBadge = ({ allergens, userAllergies, severity = 'warning' }) => {
  if (!allergens || !userAllergies || allergens.length === 0 || userAllergies.length === 0) {
    return null;
  }

  // Find matching allergies between food item and user allergies
  const matchingAllergies = allergens.filter(allergen => 
    userAllergies.some(userAllergy => 
      userAllergy.toLowerCase().includes(allergen.toLowerCase()) ||
      allergen.toLowerCase().includes(userAllergy.toLowerCase())
    )
  );

  if (matchingAllergies.length === 0) {
    return null;
  }

  const getBadgeClass = () => {
    switch (severity) {
      case 'danger':
        return 'allergy-badge danger';
      case 'warning':
        return 'allergy-badge warning';
      case 'info':
        return 'allergy-badge info';
      default:
        return 'allergy-badge warning';
    }
  };

  const getIcon = () => {
    switch (severity) {
      case 'danger':
        return '⚠️';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '⚠️';
    }
  };

  return (
    <div className={getBadgeClass()}>
      <span className="badge-icon">{getIcon()}</span>
      <div className="badge-content">
        <span className="badge-title">Allergy Alert</span>
        <span className="badge-allergens">
          Contains: {matchingAllergies.join(', ')}
        </span>
      </div>
    </div>
  );
};

export default AllergyBadge;