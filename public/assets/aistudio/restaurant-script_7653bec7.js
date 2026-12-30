const restaurantData = {
  "spice-villa": {
    name: "Spice Villa",
    dishes: [
      { name: "Paneer Butter Masala", price: "₹220", rating: "4.5", img: "https://images.pexels.com/photos/1111315/pexels-photo-1111315.jpeg" },
      { name: "Chicken Biryani", price: "₹250", rating: "4.7", img: "https://images.pexels.com/photos/616354/pexels-photo-616354.jpeg" },
      { name: "Tandoori Roti", price: "₹25", rating: "4.2", img: "https://images.pexels.com/photos/1600711/pexels-photo-1600711.jpeg" },
      { name: "Butter Naan", price: "₹30", rating: "4.3", img: "https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg" },
      { name: "Kadai Paneer", price: "₹240", rating: "4.4", img: "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg" },
      { name: "Gulab Jamun", price: "₹80", rating: "4.8", img: "https://images.pexels.com/photos/8963951/pexels-photo-8963951.jpeg" }
    ]
  },
  "tandoori-nights": {
    name: "Tandoori Nights",
    dishes: [
      { name: "Tandoori Chicken", price: "₹270", rating: "4.6", img: "https://images.pexels.com/photos/1250268/pexels-photo-1250268.jpeg" },
      { name: "Mutton Kebab", price: "₹290", rating: "4.5", img: "https://images.pexels.com/photos/858501/pexels-photo-858501.jpeg" },
      { name: "Garlic Naan", price: "₹35", rating: "4.4", img: "https://images.pexels.com/photos/533278/pexels-photo-533278.jpeg" },
      { name: "Seekh Kebab", price: "₹200", rating: "4.7", img: "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg" },
      { name: "Butter Chicken", price: "₹260", rating: "4.8", img: "https://images.pexels.com/photos/2232/vegetables-italian-pizza-restaurant.jpg" },
      { name: "Raita", price: "₹60", rating: "4.1", img: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg" }
    ]
  },
  "veggie-delight": {
    name: "Veggie Delight",
    dishes: [
      { name: "Caesar Salad", price: "₹150", rating: "4.6", img: "https://images.pexels.com/photos/1640770/pexels-photo-1640770.jpeg" },
      { name: "Veg Burger", price: "₹180", rating: "4.5", img: "https://images.pexels.com/photos/1639562/pexels-photo-1639562.jpeg" },
      { name: "Grilled Sandwich", price: "₹130", rating: "4.3", img: "https://images.pexels.com/photos/1600710/pexels-photo-1600710.jpeg" },
      { name: "Pasta Primavera", price: "₹200", rating: "4.6", img: "https://images.pexels.com/photos/1279331/pexels-photo-1279331.jpeg" },
      { name: "Veggie Pizza", price: "₹220", rating: "4.7", img: "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg" },
      { name: "Fruit Bowl", price: "₹100", rating: "4.9", img: "https://images.pexels.com/photos/1640778/pexels-photo-1640778.jpeg" }
    ]
  }
};

const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const data = restaurantData[id];

document.getElementById("restaurant-name").textContent = data?.name || "Restaurant";

const dishList = document.getElementById("dish-list");

if (data) {
  data.dishes.forEach(dish => {
    const card = document.createElement("div");
    card.className = "dish-card";
    card.innerHTML = `
      <img src="${dish.img}" alt="${dish.name}" />
      <div class="dish-info">
        <h4>${dish.name}</h4>
        <p>Price: ${dish.price}</p>
        <p>Rating: ⭐ ${dish.rating}</p>
      </div>
    `;
    dishList.appendChild(card);
  });
}
