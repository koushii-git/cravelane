// cart.js
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(itemName, price) {
  cart.push({ name: itemName, price });
  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${itemName} added to cart!`);
}

function loadCart() {
  const cartContainer = document.getElementById("cart-items");
  const totalSpan = document.getElementById("total-price");
  cartContainer.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cart.forEach((item, index) => {
      total += item.price;
      cartContainer.innerHTML += `
        <div style="margin-bottom:10px;">
          ${item.name} - ₹${item.price}
          <button onclick="removeItem(${index})">Remove</button>
        </div>
      `;
    });
  }

  totalSpan.textContent = `₹${total}`;
}

function removeItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}
