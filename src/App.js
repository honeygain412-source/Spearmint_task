import React, { useState } from "react";
import axios from "axios";

function App() {
  const [input, setInput] = useState("");
  const [recommendations, setRecommendations] = useState([]);

  // Expanded Product List (15 items)
  const products = [
    { id: 1, name: "iPhone 14", price: 999, category: "phone", brand: "Apple" },
    { id: 2, name: "Samsung Galaxy S22", price: 850, category: "phone", brand: "Samsung" },
    { id: 3, name: "OnePlus Nord", price: 450, category: "phone", brand: "OnePlus" },
    { id: 4, name: "MacBook Air", price: 1200, category: "laptop", brand: "Apple" },
    { id: 5, name: "Dell Inspiron", price: 700, category: "laptop", brand: "Dell" },
    { id: 6, name: "Sony WH-1000XM4", price: 350, category: "headphones", brand: "Sony" },
    { id: 7, name: "iPad Pro", price: 1100, category: "tablet", brand: "Apple" },
    { id: 8, name: "Samsung Galaxy Tab S8", price: 800, category: "tablet", brand: "Samsung" },
    { id: 9, name: "Bose QuietComfort 45", price: 400, category: "headphones", brand: "Bose" },
    { id: 10, name: "HP Pavilion 15", price: 650, category: "laptop", brand: "HP" },
    { id: 11, name: "Google Pixel 7", price: 750, category: "phone", brand: "Google" },
    { id: 12, name: "Asus ROG Zephyrus", price: 1500, category: "laptop", brand: "Asus" },
    { id: 13, name: "JBL Flip 6", price: 120, category: "speaker", brand: "JBL" },
    { id: 14, name: "Amazon Echo Dot", price: 50, category: "speaker", brand: "Amazon" },
    { id: 15, name: "Sony Xperia 5", price: 900, category: "phone", brand: "Sony" },
  ];

  const handleRecommend = async () => {
    try {
      const response = await axios.post("http://localhost:5000/recommend", {
        userInput: input,
        products,
      });
      setRecommendations(response.data.recommendations);
    } catch (error) {
      console.error("Error fetching recommendations", error);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Poppins" }}>
      <h2>🛒 Product Recommendation System</h2>

      <input
        type="text"
        placeholder="e.g. I want a Sony laptop under 1000"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        style={{ padding: "10px", width: "300px", marginRight: "10px" }}
      />
      <button onClick={handleRecommend}>Get Recommendations</button>

      <h3>Recommended Products:</h3>
      <ul>
        {recommendations.length > 0 ? (
          recommendations.map((p) => (
            <li key={p.id}>
              {p.name} - ₹{p.price} ({p.category}, {p.brand})
            </li>
          ))
        ) : (
          <p>No recommendations yet</p>
        )}
      </ul>
    </div>
  );
}

export default App;
