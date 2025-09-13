import React, { useContext } from 'react';
import { StoreContext } from '../../context/StoreContext';
import './DietaryFilter.css';

const DietaryFilter = ({ onFilterChange, showAllItems, setShowAllItems }) => {
  const { dietaryPreferences } = useContext(StoreContext);

  const handleShowAllToggle = () => {
    setShowAllItems(!showAllItems);
    onFilterChange(!showAllItems);
  };

  if (dietaryPreferences.dietaryType.length === 0 && dietaryPreferences.allergies.length === 0) {
    return null;
  }

  return (
    <div className="dietary-filter">
      <div className="dietary-filter-header">
        <h3>Your Dietary Preferences</h3>
        <label className="filter-toggle">
          <input
            type="checkbox"
            checked={!showAllItems}
            onChange={handleShowAllToggle}
          />
          <span className="toggle-text">
            {showAllItems ? 'Show all items' : 'Filter by my preferences'}
          </span>
        </label>
      </div>

      {!showAllItems && (
        <div className="active-preferences">
          {dietaryPreferences.dietaryType.length > 0 && (
            <div className="preference-section">
              <span className="section-label">Dietary Types:</span>
              <div className="preference-tags">
                {dietaryPreferences.dietaryType.map(pref => (
                  <span key={pref} className="preference-tag dietary-type">
                    {pref}
                  </span>
                ))}
              </div>
            </div>
          )}

          {dietaryPreferences.allergies.length > 0 && (
            <div className="preference-section">
              <span className="section-label">Avoiding:</span>
              <div className="preference-tags">
                {dietaryPreferences.allergies.map(allergy => (
                  <span key={allergy} className="preference-tag allergy">
                    {allergy}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DietaryFilter;