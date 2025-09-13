import React from "react";
import "./SearchResults.css";

const SearchResults = ({ results, onSelect, url }) => {
    if (
        !results ||
        (results.foods?.length === 0 && results.categories?.length === 0)
    ) {
        return (
            <div className="search-results">
                <div className="no-results">No results found</div>
            </div>
        );
    }

    return (
        <div className="search-results">
            {results?.foods?.length > 0 && (
                <div className="search-section">
                    <div className="section-title">Food Items</div>
                    {results.foods.map((food, index) => (
                        <div
                            key={index}
                            className="search-result-item"
                            onClick={() => onSelect(food)}
                        >
                            <img
                                src={
                                    food.image
                                        ? `${url}/uploads/${food.image}`
                                        : "https://via.placeholder.com/40x40/f1f1f1/666?text=No+Image"
                                }
                                alt={food.name}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src =
                                        "https://via.placeholder.com/40x40/f1f1f1/666?text=No+Image";
                                }}
                            />
                            <div className="result-details">
                                <div className="result-name">{food.name}</div>
                                <div className="result-category">
                                    {food.category}
                                </div>
                                {food.dietaryTags?.length > 0 && (
                                    <div className="dietary-tags">
                                        {food.dietaryTags
                                            .slice(0, 2)
                                            .map((tag, i) => (
                                                <span
                                                    key={i}
                                                    className="dietary-tag"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                    </div>
                                )}
                            </div>
                            <div className="result-price">৳{food.price}</div>
                        </div>
                    ))}
                </div>
            )}

            {results.categories?.length > 0 && (
                <div className="search-section">
                    <div className="section-title">Categories</div>
                    {results.categories.map((category, index) => (
                        <div
                            key={index}
                            className="search-result-item"
                            onClick={() =>
                                onSelect({ type: "category", value: category })
                            }
                        >
                            <div className="result-name">{category}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchResults;
