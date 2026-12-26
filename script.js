// JSON API URL
const MENU_API =
  "https://storage.googleapis.com/acciojob-open-file-collections/appsmith-uploads/bb3807e9b0bc49958d39563eb1759406.json";

// Global variables
let menuItems = [];
let cart = [];
let toastTimer;

// DOM elements
const homeMenuGrid = document.getElementById("homeMenuGrid");
const fullMenuGrid = document.getElementById("fullMenuGrid");
const searchInput = document.getElementById("searchInput");

const cartItemsContainer = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const placeOrderButton = document.getElementById("placeOrderButton");
const toast = document.getElementById("toast");

// FORMAT PRICE
function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

// SHOW NOTIFICATION
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// CREATE FOOD CARD
function createFoodCard(item) {
  return `
        <article class="food-card">

            <div class="food-image-wrap">
                <img
                    class="food-image"
                    src="${item.imgSrc}"
                    alt="${item.name}"
                    loading="lazy"
                    onerror="this.src='https://placehold.co/600x400/25282d/ffffff?text=Food'"
                >
            </div>

            <div class="food-details">

                <div>
                    <h3 class="food-name">${item.name}</h3>
                    <p class="food-price">${formatPrice(item.price)}</p>
                </div>

                <button
                    class="add-button"
                    type="button"
                    data-add="${item.id}"
                >
                    +
                </button>

            </div>

        </article>
    `;
}

// RENDER MENU
function renderMenu(items) {
  const cards = items.map(createFoodCard).join("");

  const emptyMessage = `
        <p class="no-results">
            No food items match your search.
        </p>
    `;

  homeMenuGrid.innerHTML = cards || emptyMessage;
  fullMenuGrid.innerHTML = cards || emptyMessage;

  document.getElementById("menuCount").textContent =
    `${items.length} delicious choices`;
}

// --------------------------------------------------
// TASK 1: getMenu()
// Fetch food items from JSON and display them.
// --------------------------------------------------

async function getMenu() {
  try {
    const response = await fetch(MENU_API);

    if (!response.ok) {
      throw new Error("Failed to fetch menu data");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid menu data");
    }

    menuItems = data;

    renderMenu(menuItems);

    console.log("Menu loaded successfully:", menuItems);

    return menuItems;
  } catch (error) {
    console.error("Error loading menu:", error);

    homeMenuGrid.innerHTML = `
            <p class="no-results">
                Unable to load menu. Please refresh the page.
            </p>
        `;

    fullMenuGrid.innerHTML = `
            <p class="no-results">
                Unable to load menu. Please refresh the page.
            </p>
        `;

    showToast("Could not load menu. Please try again.");

    throw error;
  }
}

// --------------------------------------------------
// TASK 2: TakeOrder()
// Return a promise that resolves after 2500ms.
// Select 3 random food items.
// --------------------------------------------------

function TakeOrder() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (menuItems.length < 3) {
        reject(new Error("Not enough food items available"));
        return;
      }

      // Select burgers when at least 3 are available.
      // Otherwise use the supplied menu as a fallback.
      const burgers = menuItems.filter((item) =>
        item.name.toLowerCase().includes("burger"),
      );

      const availableItems = burgers.length >= 3 ? burgers : menuItems;

      // Shuffle items randomly
      const shuffledItems = [...availableItems].sort(() => Math.random() - 0.5);

      // Select 3 different items
      const selectedItems = shuffledItems.slice(0, 3);

      const order = {
        order_status: true,
        paid: false,
        items: selectedItems,
      };

      resolve(order);
    }, 2500);
  });
}

// --------------------------------------------------
// TASK 3: orderPrep()
// Return a promise that resolves after 1500ms.
// --------------------------------------------------

function orderPrep() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        order_status: true,
        paid: false,
      });
    }, 1500);
  });
}

// --------------------------------------------------
// TASK 4: payOrder()
// Return a promise that resolves after 1000ms.
// --------------------------------------------------

function payOrder() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        order_status: true,
        paid: true,
      });
    }, 1000);
  });
}

// --------------------------------------------------
// TASK 5: thankyouFnc()
// Display thank-you alert.
// --------------------------------------------------

function thankyouFnc() {
  alert("Thank you for eating with us today!");
}

// --------------------------------------------------
// CART FUNCTIONALITY
// --------------------------------------------------

// Add food item to cart
function addToCart(itemId) {
  const selectedItem = menuItems.find(
    (item) => String(item.id) === String(itemId),
  );

  if (!selectedItem) return;

  const existingItem = cart.find((item) => String(item.id) === String(itemId));

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...selectedItem,
      quantity: 1,
    });
  }

  renderCart();

  showToast(`${selectedItem.name} added to your order`);
}

// Display cart items
function renderCart() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  cartCount.textContent = totalQuantity;

  cartTotal.textContent = formatPrice(totalPrice);

  placeOrderButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
            <p class="cart-empty">
                Your cart is empty. Add something tasty!
            </p>
        `;

    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `

        <div class="cart-row">

            <div>
                <strong>${item.name}</strong>
                <small>${formatPrice(item.price)} each</small>
            </div>

            <div class="quantity-controls">

                <button
                    type="button"
                    data-quantity="minus"
                    data-id="${item.id}"
                >
                    −
                </button>

                <span>${item.quantity}</span>

                <button
                    type="button"
                    data-quantity="plus"
                    data-id="${item.id}"
                >
                    +
                </button>

            </div>

        </div>

    `,
    )
    .join("");
}

// Change quantity
function changeQuantity(itemId, change) {
  const item = cart.find((cartItem) => String(cartItem.id) === String(itemId));

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter((cartItem) => String(cartItem.id) !== String(itemId));
  }

  renderCart();
}

// --------------------------------------------------
// TASK 6: HANDLE ALL FOUR PROMISES
// Using async/await
// --------------------------------------------------

async function processOrder() {
  if (menuItems.length < 3) {
    showToast("Please wait for the menu to load.");

    return;
  }

  placeOrderButton.disabled = true;
  placeOrderButton.textContent = "Processing...";

  try {
    // STEP 1: Take Order
    showToast("Taking your order...");

    const order = await TakeOrder();

    console.log("1. Order received:", order);

    // STEP 2: Prepare Order
    showToast("Your order is being prepared...");

    const preparation = await orderPrep();

    console.log("2. Order preparation:", preparation);

    // STEP 3: Pay Order
    showToast("Your food is ready. Processing payment...");

    const payment = await payOrder();

    console.log("3. Payment completed:", payment);

    // STEP 4: Thank You
    if (payment.paid === true) {
      console.log("4. Payment successful!");

      cart = [];

      renderCart();

      thankyouFnc();

      showToast("Order completed successfully!");
    } else {
      throw new Error("Payment was not successful.");
    }
  } catch (error) {
    console.error("Order processing failed:", error);

    showToast(error.message || "Something went wrong.");
  } finally {
    placeOrderButton.textContent = "Place Order";

    placeOrderButton.disabled = cart.length === 0;
  }
}

// --------------------------------------------------
// NAVIGATION BETWEEN SCREENS
// --------------------------------------------------

function showPage(pageName) {
  const pageIds = {
    home: "homePage",
    menu: "menuPage",
    orders: "ordersPage",
    wallet: "walletPage",
    profile: "profilePage",
  };

  // Hide all pages
  Object.values(pageIds).forEach((id) => {
    document.getElementById(id).classList.add("hidden");
  });

  // Show selected page
  const selectedPage = document.getElementById(
    pageIds[pageName] || pageIds.home,
  );

  selectedPage.classList.remove("hidden");

  // Update active navigation link
  document.querySelectorAll(".nav-link[data-page]").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });
}

// --------------------------------------------------
// EVENT LISTENERS
// --------------------------------------------------

// Handle dynamically generated buttons
document.addEventListener("click", (event) => {
  // Add item
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    addToCart(addButton.dataset.add);

    return;
  }

  // Change quantity
  const quantityButton = event.target.closest("[data-quantity]");

  if (quantityButton) {
    const change = quantityButton.dataset.quantity === "plus" ? 1 : -1;

    changeQuantity(quantityButton.dataset.id, change);

    return;
  }

  // Navigation
  const navButton = event.target.closest("[data-page]");

  if (navButton) {
    showPage(navButton.dataset.page);

    return;
  }

  // Navigate to menu
  if (event.target.closest("[data-go-menu]")) {
    showPage("menu");
  }
});

// Search food items
searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredItems = menuItems.filter((item) =>
    item.name.toLowerCase().includes(searchTerm),
  );

  renderMenu(filteredItems);
});

// Place order button
placeOrderButton.addEventListener("click", processOrder);

// Login and signup demo buttons
document.getElementById("signupButton").addEventListener("click", () => {
  showToast("Signup is a demo feature.");
});

document.getElementById("loginButton").addEventListener("click", () => {
  showToast("Login is a demo feature.");
});

document.getElementById("profileButton").addEventListener("click", () => {
  showPage("profile");
});

document.getElementById("logoutButton").addEventListener("click", () => {
  showToast("You are viewing the restaurant demo.");
});



// Load menu when the page opens
getMenu().catch(() => {
  // Error is already handled inside getMenu()
});
