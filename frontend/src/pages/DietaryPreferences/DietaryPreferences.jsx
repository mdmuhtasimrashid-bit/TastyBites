import React, { useContext, useState, useEffect } from "react";
import { StoreContext } from "../../context/StoreContext";
import "./DietaryPreferences.css";
import { toast } from "react-toastify";

const DietaryPreferences = () => {
    const {
        token,
        userProfile,
        dietaryPreferences,
        updateDietaryPreferences,
        url,
    } = useContext(StoreContext);

    const [preferences, setPreferences] = useState({
        dietaryType: [],
        allergies: [],
        customAllergy: "",
    });

    const [isLoading, setIsLoading] = useState(false);

    const dietaryTypes = [
        {
            id: "vegetarian",
            label: "Vegetarian",
            description: "No meat or fish",
        },
        { id: "vegan", label: "Vegan", description: "No animal products" },
        {
            id: "gluten-free",
            label: "Gluten-Free",
            description: "No gluten-containing ingredients",
        },
        {
            id: "dairy-free",
            label: "Dairy-Free",
            description: "No dairy products",
        },
        {
            id: "nut-free",
            label: "Nut-Free",
            description: "No nuts or nut products",
        },
        {
            id: "halal",
            label: "Halal",
            description: "Islamic dietary requirements",
        },
        {
            id: "kosher",
            label: "Kosher",
            description: "Jewish dietary requirements",
        },
        { id: "keto", label: "Keto", description: "Low-carb, high-fat diet" },
        {
            id: "paleo",
            label: "Paleo",
            description: "Whole foods, no processed",
        },
    ];

    const commonAllergies = [
        "Nuts",
        "Dairy",
        "Eggs",
        "Soy",
        "Wheat",
        "Fish",
        "Shellfish",
        "Sesame",
        "Peanuts",
        "Tree nuts",
        "Mustard",
        "Celery",
        "Lupin",
    ];

    useEffect(() => {
        if (dietaryPreferences) {
            setPreferences(dietaryPreferences);
        }
    }, [dietaryPreferences]);

    if (!token) {
        return (
            <div className="dietary-preferences">
                <div className="dietary-container">
                    <h2>Please log in to manage your dietary preferences</h2>
                </div>
            </div>
        );
    }

    const handleDietaryTypeChange = (typeId) => {
        setPreferences((prev) => ({
            ...prev,
            dietaryType: prev.dietaryType.includes(typeId)
                ? prev.dietaryType.filter((id) => id !== typeId)
                : [...prev.dietaryType, typeId],
        }));
    };

    const handleAllergyToggle = (allergy) => {
        setPreferences((prev) => ({
            ...prev,
            allergies: prev.allergies.includes(allergy)
                ? prev.allergies.filter((a) => a !== allergy)
                : [...prev.allergies, allergy],
        }));
    };

    const handleCustomAllergyAdd = () => {
        if (
            preferences.customAllergy.trim() &&
            !preferences.allergies.includes(preferences.customAllergy.trim())
        ) {
            setPreferences((prev) => ({
                ...prev,
                allergies: [...prev.allergies, prev.customAllergy.trim()],
                customAllergy: "",
            }));
        }
    };

    const handleCustomAllergyKeyPress = (e) => {
        if (e.key === "Enter") {
            handleCustomAllergyAdd();
        }
    };

    const removeCustomAllergy = (allergy) => {
        setPreferences((prev) => ({
            ...prev,
            allergies: prev.allergies.filter((a) => a !== allergy),
        }));
    };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const success = await updateDietaryPreferences(preferences);
            if (success) {
                toast.success("Dietary preferences updated successfully!");
            } else {
                toast.error("Failed to update preferences");
            }
        } catch (error) {
            console.error("Error in handleSave:", error);
            toast.error("Error updating preferences");
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setPreferences({
            dietaryType: [],
            allergies: [],
            customAllergy: "",
        });
    };

    return (
        <div className="dietary-preferences">
            <div className="dietary-container">
                <div className="dietary-header">
                    <h2>Dietary Preferences & Allergies</h2>
                    <p>
                        Customize your food experience by setting your dietary
                        preferences and allergy information
                    </p>
                </div>

                <div className="dietary-content">
                    {/* Dietary Types Section */}
                    <div className="dietary-section">
                        <h3>Dietary Preferences</h3>
                        <p className="section-description">
                            Select your dietary preferences to see relevant food
                            options
                        </p>
                        <div className="dietary-types-grid">
                            {dietaryTypes.map((type) => (
                                <div
                                    key={type.id}
                                    className={`dietary-type-card ${
                                        preferences.dietaryType.includes(
                                            type.id
                                        )
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        handleDietaryTypeChange(type.id)
                                    }
                                >
                                    <div className="dietary-type-content">
                                        <h4>{type.label}</h4>
                                        <p>{type.description}</p>
                                    </div>
                                    <div className="dietary-type-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={preferences.dietaryType.includes(
                                                type.id
                                            )}
                                            onChange={() =>
                                                handleDietaryTypeChange(type.id)
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Allergies Section */}
                    <div className="dietary-section">
                        <h3>Food Allergies</h3>
                        <p className="section-description">
                            Select foods you're allergic to. We'll warn you
                            before you add them to your cart.
                        </p>

                        {/* Common Allergies */}
                        <div className="allergies-subsection">
                            <h4>Common Allergies</h4>
                            <div className="allergies-grid">
                                {commonAllergies.map((allergy) => (
                                    <div
                                        key={allergy}
                                        className={`allergy-tag ${
                                            preferences.allergies.includes(
                                                allergy
                                            )
                                                ? "selected"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            handleAllergyToggle(allergy)
                                        }
                                    >
                                        {allergy}
                                        {preferences.allergies.includes(
                                            allergy
                                        ) && (
                                            <span className="remove-x">×</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Custom Allergies */}
                        <div className="allergies-subsection">
                            <h4>Add Custom Allergy</h4>
                            <div className="custom-allergy-input">
                                <input
                                    type="text"
                                    placeholder="Enter custom allergy (e.g., specific spice, ingredient)"
                                    value={preferences.customAllergy}
                                    onChange={(e) =>
                                        setPreferences((prev) => ({
                                            ...prev,
                                            customAllergy: e.target.value,
                                        }))
                                    }
                                    onKeyPress={handleCustomAllergyKeyPress}
                                />
                                <button
                                    onClick={handleCustomAllergyAdd}
                                    disabled={!preferences.customAllergy.trim()}
                                    className="add-allergy-btn"
                                >
                                    Add
                                </button>
                            </div>
                        </div>

                        {/* Selected Allergies Display */}
                        {preferences.allergies.length > 0 && (
                            <div className="allergies-subsection">
                                <h4>Your Allergies</h4>
                                <div className="selected-allergies">
                                    {preferences.allergies.map((allergy) => (
                                        <div
                                            key={allergy}
                                            className="selected-allergy-tag"
                                        >
                                            {allergy}
                                            <button
                                                onClick={() =>
                                                    removeCustomAllergy(allergy)
                                                }
                                                className="remove-allergy-btn"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="dietary-actions">
                        <button
                            className="btn-save"
                            onClick={handleSave}
                            disabled={isLoading}
                        >
                            {isLoading ? "Saving..." : "Save Preferences"}
                        </button>
                        <button
                            className="btn-reset"
                            onClick={handleReset}
                            disabled={isLoading}
                        >
                            Reset All
                        </button>
                    </div>

                    {/* Info Section */}
                    <div className="dietary-info">
                        <div className="info-card">
                            <h4>🛡️ How We Use Your Preferences</h4>
                            <ul>
                                <li>
                                    Filter menu items based on your dietary
                                    choices
                                </li>
                                <li>
                                    Show clear allergy warnings on relevant
                                    foods
                                </li>
                                <li>
                                    Recommend dishes that match your preferences
                                </li>
                                <li>
                                    Prevent accidental ordering of allergenic
                                    foods
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DietaryPreferences;
