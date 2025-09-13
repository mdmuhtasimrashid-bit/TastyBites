import React, { useState, useEffect } from "react";
import "./Edit.css";
import { assets } from "../../assets/assets";
import axios from "axios";
import { toast } from "react-toastify";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate, useParams } from "react-router-dom";

const Edit = ({ url }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { token, admin } = useContext(StoreContext);
  const [image, setImage] = useState(false);
  const [currentImage, setCurrentImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    discountPrice: "",
    discountPercentage: "",
    category: "Salad",
    dietaryPreference: "None",
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  // Fetch existing food item data
  const fetchFoodItem = async () => {
    try {
      const response = await axios.get(`${url}/api/food/${id}`);
      if (response.data.success) {
        const foodItem = response.data.data;
        setData({
          name: foodItem.name || "",
          description: foodItem.description || "",
          price: foodItem.price || "",
          discountPrice: foodItem.discountPrice || "",
          discountPercentage: foodItem.discountPercentage || "",
          category: foodItem.category || "Salad",
          dietaryPreference: foodItem.dietaryPreference || "None",
        });
        setCurrentImage(foodItem.image || "");
        setLoading(false);
      } else {
        toast.error("Failed to fetch food item");
        navigate("/list");
      }
    } catch (error) {
      console.error("Error fetching food item:", error);
      toast.error("Error fetching food item");
      navigate("/list");
    }
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", Number(data.price));
    if (data.discountPrice) {
      formData.append("discountPrice", Number(data.discountPrice));
    }
    if (data.discountPercentage) {
      formData.append("discountPercentage", Number(data.discountPercentage));
    }
    formData.append("category", data.category);
    formData.append("dietaryPreference", data.dietaryPreference);
    if (image) {
      formData.append("image", image);
    }

    try {
      const response = await axios.put(`${url}/api/food/${id}`, formData, {
        headers: { token },
      });
      if (response.data.success) {
        toast.success(response.data.message || "Food item updated successfully");
        navigate("/list");
      } else {
        toast.error(response.data.message || "Failed to update food item");
      }
    } catch (error) {
      console.error("Error updating food item:", error);
      toast.error("Error updating food item");
    }
  };

  useEffect(() => {
    if (!admin && !token) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    if (id) {
      fetchFoodItem();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="edit loading">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="edit">
      <form onSubmit={onSubmitHandler} className="flex-col">
        <div className="edit-img-upload flex-col">
          <p>Upload image</p>
          <label htmlFor="image">
            <img
              src={
                image
                  ? URL.createObjectURL(image)
                  : currentImage
                  ? `${url}/images/${currentImage}`
                  : assets.upload_area
              }
              alt=""
            />
          </label>
          <input
            onChange={(e) => setImage(e.target.files[0])}
            type="file"
            id="image"
            hidden
          />
          {currentImage && !image && (
            <p className="current-image-info">Current image: {currentImage}</p>
          )}
        </div>
        <div className="edit-product-name flex-col">
          <p>Product name</p>
          <input
            onChange={onChangeHandler}
            value={data.name}
            type="text"
            name="name"
            placeholder="Type here"
            required
          />
        </div>
        <div className="edit-product-description flex-col">
          <p>Product description</p>
          <textarea
            onChange={onChangeHandler}
            value={data.description}
            name="description"
            rows="6"
            placeholder="Write content here"
            required
          ></textarea>
        </div>
        <div className="edit-category-price">
          <div className="edit-category flex-col">
            <p>Product category</p>
            <select
              name="category"
              required
              onChange={onChangeHandler}
              value={data.category}
            >
              <option value="Salad">Salad</option>
              <option value="Rolls">Rolls</option>
              <option value="Deserts">Deserts</option>
              <option value="Sandwich">Sandwich</option>
              <option value="Cake">Cake</option>
              <option value="Pure Veg">Pure Veg</option>
              <option value="Pasta">Pasta</option>
              <option value="Noodles">Noodles</option>
            </select>
          </div>
          <div className="edit-price flex-col">
            <p>Product price</p>
            <input
              onChange={onChangeHandler}
              value={data.price}
              type="Number"
              name="price"
              placeholder="$20"
              required
            />
          </div>
        </div>
        <div className="edit-discount-section">
          <div className="edit-discount-price flex-col">
            <p>Discount Price (Optional)</p>
            <input
              onChange={onChangeHandler}
              value={data.discountPrice}
              type="Number"
              name="discountPrice"
              placeholder="$15"
            />
          </div>
          <div className="edit-discount-percentage flex-col">
            <p>Discount Percentage (Optional)</p>
            <input
              onChange={onChangeHandler}
              value={data.discountPercentage}
              type="Number"
              name="discountPercentage"
              placeholder="25"
              min="0"
              max="100"
            />
          </div>
        </div>
        <div className="edit-dietary-preference flex-col">
          <p>Dietary Preference</p>
          <select
            name="dietaryPreference"
            onChange={onChangeHandler}
            value={data.dietaryPreference}
          >
            <option value="None">None</option>
            <option value="Allergic">Allergic</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Gluten-Free">Gluten-Free</option>
            <option value="Dairy-Free">Dairy-Free</option>
            <option value="Keto">Keto</option>
            <option value="Low-Carb">Low-Carb</option>
            <option value="Halal">Halal</option>
            <option value="Kosher">Kosher</option>
          </select>
        </div>
        <div className="edit-buttons">
          <button type="submit" className="edit-btn-submit">
            UPDATE
          </button>
          <button 
            type="button" 
            className="edit-btn-cancel"
            onClick={() => navigate("/list")}
          >
            CANCEL
          </button>
        </div>
      </form>
    </div>
  );
};

export default Edit;