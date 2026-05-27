const products = [
    {
        id: 1,
        name: "Halo Wall Analog",
        type: "analog",
        price: 149,
        badge: "HA",
        accent: "#0077ed",
        accentSoft: "rgba(0, 119, 237, 0.18)",
        description: "A glass-rimmed analog centerpiece with sweeping motion and soft wall glow."
    },
    {
        id: 2,
        name: "Pulse Digital Desk",
        type: "digital",
        price: 119,
        badge: "PD",
        accent: "#26d5d0",
        accentSoft: "rgba(38, 213, 208, 0.2)",
        description: "A compact digital clock with crisp numerals and a calm bedside profile."
    },
    {
        id: 3,
        name: "Arc Studio Analog",
        type: "analog",
        price: 189,
        badge: "AS",
        accent: "#ff6d5a",
        accentSoft: "rgba(255, 109, 90, 0.18)",
        description: "A sculpted analog face with polished hands for studios and living rooms."
    },
    {
        id: 4,
        name: "Lumen Digital Pro",
        type: "digital",
        price: 159,
        badge: "LP",
        accent: "#9de456",
        accentSoft: "rgba(157, 228, 86, 0.24)",
        description: "A bright digital display tuned for desks, shelves, and fast readability."
    }
];

let cart = [];
let toastTimer;

function money(value) {
    return value.toLocaleString("en-US");
}

function renderShop() {
    const grid = document.getElementById("product-grid");

    grid.innerHTML = products.map((product) => `
        <article class="product-card glass-shell" style="--accent: ${product.accent}; --accent-soft: ${product.accentSoft};">
            <div class="product-art">
                ${product.type === "analog" ? analogMarkup(product.id) : digitalMarkup(product.id)}
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-footer">
                    <span class="price">$${money(product.price)}</span>
                    <button class="liquid-btn primary add-btn" onclick="addToCart(${product.id})">Add</button>
                </div>
            </div>
        </article>
    `).join("");

    updateClocks();
}

function analogMarkup(id) {
    return `
        <div class="analog-clock" aria-label="Live analog clock">
            <span class="tick t12"></span>
            <span class="tick t3"></span>
            <span class="tick t6"></span>
            <span class="tick t9"></span>
            <span class="hand hour" id="clock-${id}-hour"></span>
            <span class="hand minute" id="clock-${id}-minute"></span>
            <span class="hand second" id="clock-${id}-second"></span>
            <span class="pin"></span>
        </div>
    `;
}

function digitalMarkup(id) {
    return `
        <div class="digital-clock" aria-label="Live digital clock">
            <span class="digital-display" id="clock-${id}-digital">00:00:00</span>
            <span class="digital-meta">
                <span id="clock-${id}-date">Today</span>
                <span>LIVE</span>
            </span>
        </div>
    `;
}

function updateClocks() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const milliseconds = now.getMilliseconds();
    const smoothSeconds = seconds + milliseconds / 1000;
    const smoothMinutes = minutes + smoothSeconds / 60;
    const smoothHours = (hours % 12) + smoothMinutes / 60;
    const hourRotation = smoothHours * 30;
    const minuteRotation = smoothMinutes * 6;
    const secondRotation = smoothSeconds * 6;
    const digitalTime = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
    const shortTime = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
    const dateText = now.toLocaleDateString([], {
        weekday: "short",
        month: "short",
        day: "numeric"
    });

    document.querySelectorAll(".hand.hour, .preview-hour").forEach((hand) => {
        hand.style.setProperty("--rotation", `${hourRotation}deg`);
    });
    document.querySelectorAll(".hand.minute, .preview-minute").forEach((hand) => {
        hand.style.setProperty("--rotation", `${minuteRotation}deg`);
    });
    document.querySelectorAll(".hand.second, .preview-second").forEach((hand) => {
        hand.style.setProperty("--rotation", `${secondRotation}deg`);
    });

    document.querySelectorAll(".digital-display").forEach((display) => {
        display.textContent = digitalTime;
    });
    document.querySelectorAll(".digital-meta span:first-child").forEach((display) => {
        display.textContent = dateText;
    });
    document.querySelectorAll(".live-digital").forEach((display) => {
        display.textContent = shortTime;
    });
    document.querySelectorAll(".live-date").forEach((display) => {
        display.textContent = dateText;
    });
}

function addToCart(productId) {
    const product = products.find((item) => item.id === productId);
    const cartItem = cart.find((item) => item.id === productId);

    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    showToast(`${product.name} added to cart`);
}

function updateCartUI() {
    const container = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");
    const subtotal = document.getElementById("cart-subtotal");
    const total = document.getElementById("cart-total");
    const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const value = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    count.textContent = quantity;
    subtotal.textContent = money(value);
    total.textContent = money(value);

    if (!cart.length) {
        container.innerHTML = `
            <div class="empty-cart">
                <div>
                    <h3>Your cart is empty.</h3>
                    <p>Add a live clock from the collection to begin checkout.</p>
                    <button class="liquid-btn primary" onclick="showShop()">Shop clocks</button>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = cart.map((item) => `
        <div class="cart-item" style="--accent-soft: ${item.accentSoft};">
            <div class="cart-thumb">${item.badge}</div>
            <div>
                <p class="cart-title">${item.name}</p>
                <p class="cart-meta">$${money(item.price)} each</p>
            </div>
            <div class="quantity" aria-label="Quantity controls for ${item.name}">
                <button onclick="changeQuantity(${item.id}, -1)" aria-label="Decrease ${item.name}">-</button>
                <strong>${item.quantity}</strong>
                <button onclick="changeQuantity(${item.id}, 1)" aria-label="Increase ${item.name}">+</button>
            </div>
        </div>
    `).join("");
}

function changeQuantity(id, delta) {
    const item = cart.find((cartItem) => cartItem.id === id);

    if (!item) return;

    item.quantity += delta;

    if (item.quantity <= 0) {
        cart = cart.filter((cartItem) => cartItem.id !== id);
    }

    updateCartUI();
}

function checkout() {
    if (!cart.length) {
        showToast("Add a clock before checkout");
        return;
    }

    cart = [];
    updateCartUI();
    toggleView("checkout-view");
}

function showShop() {
    toggleView("shop-view");
}

function showCart() {
    toggleView("cart-view");
}

function toggleView(viewId) {
    document.querySelectorAll(".view").forEach((view) => {
        view.classList.toggle("hidden", view.id !== viewId);
        view.classList.toggle("active-view", view.id === viewId);
    });

    document.getElementById("shop-tab").classList.toggle("active", viewId === "shop-view");
    document.getElementById("cart-tab").classList.toggle("active", viewId === "cart-view");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollToCollection() {
    document.getElementById("collection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

renderShop();
updateCartUI();
setInterval(updateClocks, 250);
