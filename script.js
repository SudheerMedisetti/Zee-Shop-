
// STEP 36: SHOPPING CART

let cart = JSON.parse(localStorage.getItem("zeeShopCart")) || [];

const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart-btn");
const headerCartButton = document.getElementById("header-cart-btn");

function saveCart() {
    localStorage.setItem("zeeShopCart", JSON.stringify(cart));
}

// STEP 60: PRODUCT STOCK MANAGEMENT

const stockElements = document.querySelectorAll(".stock-info");

let savedStock = JSON.parse(
    localStorage.getItem("zeeShopStock")
) || {};

function saveStock() {
    localStorage.setItem(
        "zeeShopStock",
        JSON.stringify(savedStock)
    );
}

function getProductCard(productName) {
    return Array.from(
        document.querySelectorAll(".product-card")
    ).find(function(card) {
        return card.querySelector(".add-cart-btn").dataset.name === productName;
    });
}

stockElements.forEach(function(stockElement) {
    const productCard = stockElement.closest(".product-card");

    const productName = productCard
        .querySelector(".add-cart-btn").dataset.name;

    if (savedStock[productName] === undefined) {
        savedStock[productName] = Number(stockElement.dataset.stock);
    }

    stockElement.dataset.stock = savedStock[productName];
});

saveStock();

function updateStockDisplay() {
    stockElements.forEach(function(stockElement) {
        const stock = Number(stockElement.dataset.stock);

        if (stock <= 0) {
            stockElement.textContent = "Out of Stock";
            stockElement.classList.add("out-of-stock");
        } else {
            stockElement.textContent = "Available Stock: " + stock;
            stockElement.classList.remove("out-of-stock");
        }
    });
}

function updateStockElements() {
    stockElements.forEach(function(stockElement) {
        const productName = stockElement
            .closest(".product-card")
            .querySelector(".add-cart-btn").dataset.name;

        stockElement.dataset.stock = savedStock[productName];
    });

    updateStockDisplay();
}

updateStockDisplay();

// CHECK STOCK BEFORE ADDING A PRODUCT

function addProductToCart(productName, productPrice) {
    const productCard = getProductCard(productName);

    if (!productCard) return;

    const stockElement = productCard.querySelector(".stock-info");
    const availableStock = Number(stockElement.dataset.stock);

    const existingProduct = cart.find(function(item) {
        return item.name === productName;
    });

    const cartQuantity = existingProduct
        ? existingProduct.quantity
        : 0;

    if (availableStock <= 0 || cartQuantity >= availableStock) {
        alert("Sorry! No more stock available for " + productName);
        return;
    }

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            name: productName,
            price: Number(productPrice),
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert(productName + " added to cart!");
}

// DISPLAY CART

function displayCart() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="empty-cart">
                Your cart is currently empty.
            </p>
        `;
    }

    cart.forEach(function(product) {
        const item = document.createElement("div");
        item.className = "cart-item";

        item.innerHTML = `
            <div>
                <h3>${product.name}</h3>
                <p>Price: ₹${product.price}</p>

                <div class="quantity-controls">
                    <button class="quantity-btn minus-btn">-</button>
                    <span class="quantity">${product.quantity}</span>
                    <button class="quantity-btn plus-btn">+</button>
                </div>

                <p>
                    Subtotal: ₹${product.price * product.quantity}
                </p>
            </div>

            <button class="remove-btn">Remove</button>
        `;

        cartItems.appendChild(item);

        // INCREASE QUANTITY WITH STOCK CHECK

        item.querySelector(".plus-btn").addEventListener("click", function() {
            const productCard = getProductCard(product.name);
            const availableStock = Number(
                productCard.querySelector(".stock-info").dataset.stock
            );

            if (product.quantity >= availableStock) {
                alert("Sorry! No more stock available for " + product.name);
                return;
            }

            product.quantity++;

            saveCart();
            displayCart();
        });

        // DECREASE QUANTITY

        item.querySelector(".minus-btn").addEventListener("click", function() {
            product.quantity--;

            if (product.quantity <= 0) {
                cart = cart.filter(function(cartProduct) {
                    return cartProduct !== product;
                });
            }

            saveCart();
            displayCart();
        });

        // REMOVE PRODUCT

        item.querySelector(".remove-btn").addEventListener("click", function() {
            cart = cart.filter(function(cartProduct) {
                return cartProduct !== product;
            });

            saveCart();
            displayCart();
        });
    });

    const total = cart.reduce(function(sum, product) {
        return sum + product.price * product.quantity;
    }, 0);

    const totalItems = cart.reduce(function(sum, product) {
        return sum + product.quantity;
    }, 0);

    cartCount.textContent = totalItems;
    cartTotal.textContent = total;
}

// ADD TO CART BUTTONS

const addCartButtons = document.querySelectorAll(
    ".product-card .add-cart-btn"
);

addCartButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        addProductToCart(
            button.dataset.name,
            button.dataset.price
        );
    });
});

displayCart();

// CLEAR CART

clearCartButton.addEventListener("click", function() {
    const confirmClear = confirm(
        "Are you sure you want to clear your cart?"
    );

    if (confirmClear) {
        cart = [];

        saveCart();
        displayCart();

        alert("Your cart has been cleared!");
    }
});

// SCROLL TO CART

headerCartButton.addEventListener("click", function() {
    document.getElementById("shopping-cart").scrollIntoView({
        behavior: "smooth"
    });
});

// STEP 45: PRODUCT SEARCH

const productSearch = document.getElementById("product-search");
const productCards = document.querySelectorAll(".product-card");

productSearch.addEventListener("input", function() {
    const searchText = productSearch.value.toLowerCase().trim();

    productCards.forEach(function(card) {
        const productName = card.querySelector("h3").textContent.toLowerCase();

        card.style.display = productName.includes(searchText)
            ? ""
            : "none";
    });
});

// STEP 46: CATEGORY FILTERING

const categoryCards = document.querySelectorAll(".category-card");
const allProductCards = document.querySelectorAll(".product-card");

categoryCards.forEach(function(categoryCard) {
    categoryCard.addEventListener("click", function() {
        const selectedCategory = categoryCard.dataset.category;

        allProductCards.forEach(function(productCard) {
            productCard.style.display =
                productCard.dataset.category === selectedCategory
                    ? ""
                    : "none";
        });

        document.querySelector(".products-section").scrollIntoView({
            behavior: "smooth"
        });
    });
});

// STEP 47: PRODUCT SORTING

const sortProducts = document.getElementById("sort-products");
const productsContainer = document.querySelector(".products-container");

sortProducts.addEventListener("change", function() {
    const sortValue = sortProducts.value;

    const products = Array.from(
        productsContainer.querySelectorAll(".product-card")
    );

    products.sort(function(a, b) {
        const nameA = a.querySelector("h3").textContent;
        const nameB = b.querySelector("h3").textContent;

        const priceA = Number(a.querySelector(".add-cart-btn").dataset.price);
        const priceB = Number(b.querySelector(".add-cart-btn").dataset.price);

        if (sortValue === "price-low") return priceA - priceB;
        if (sortValue === "price-high") return priceB - priceA;
        if (sortValue === "name-asc") return nameA.localeCompare(nameB);
        if (sortValue === "name-desc") return nameB.localeCompare(nameA);

        return 0;
    });

    products.forEach(function(product) {
        productsContainer.appendChild(product);
    });
});

// STEP 48: PRODUCT DETAILS MODAL

const productModal = document.getElementById("product-modal");
const modalImage = document.getElementById("modal-image");
const modalName = document.getElementById("modal-name");
const modalPrice = document.getElementById("modal-price");
const modalDescription = document.getElementById("modal-description");
const closeModalButton = document.getElementById("close-modal");
const modalAddCartButton = document.getElementById("modal-add-cart");

const productDescriptions = {
    "Wireless Headphones": "Enjoy clear sound and a comfortable listening experience with these wireless headphones.",
    "Smart Watch": "Track your daily activities and stay connected with this feature-packed smart watch.",
    "Running Shoes": "Stay comfortable during your walks and runs with these lightweight running shoes.",
    "Travel Backpack": "Carry your essentials conveniently with this spacious and durable travel backpack."
};

const productNames = document.querySelectorAll(".product-name");

productNames.forEach(function(productName) {
    productName.addEventListener("click", function() {
        const productCard = productName.closest(".product-card");
        const product = productCard.querySelector(".add-cart-btn");

        modalName.textContent = product.dataset.name;
        modalPrice.textContent = "₹" + product.dataset.price;

        modalDescription.textContent =
            productDescriptions[product.dataset.name];

        modalImage.src = productCard.querySelector("img").src;
        modalImage.alt = product.dataset.name;

        modalAddCartButton.dataset.name = product.dataset.name;
        modalAddCartButton.dataset.price = product.dataset.price;

        productModal.style.display = "flex";
    });
});

closeModalButton.addEventListener("click", function() {
    productModal.style.display = "none";
});

productModal.addEventListener("click", function(event) {
    if (event.target === productModal) {
        productModal.style.display = "none";
    }
});

// ADD TO CART FROM MODAL

modalAddCartButton.addEventListener("click", function() {
    addProductToCart(
        modalAddCartButton.dataset.name,
        modalAddCartButton.dataset.price
    );

    productModal.style.display = "none";
});

// STEP 49: WISHLIST

let wishlist = JSON.parse(
    localStorage.getItem("zeeShopWishlist")
) || [];

const headerWishlistButton = document.getElementById("header-wishlist-btn");
const wishlistCount = document.getElementById("wishlist-count");

function updateWishlistCount() {
    if (wishlistCount) {
        wishlistCount.textContent = wishlist.length;
    }
}

if (headerWishlistButton) {
    headerWishlistButton.addEventListener("click", function() {
        document.getElementById("wishlist-section").scrollIntoView({
            behavior: "smooth"
        });
    });
}

const wishlistButtons = document.querySelectorAll(".wishlist-btn");

wishlistButtons.forEach(function(button) {
    const productCard = button.closest(".product-card");
    const productName = productCard.querySelector(".product-name").textContent.trim();

    if (wishlist.includes(productName)) {
        button.classList.add("active");
        button.textContent = "♥";
    }

    button.addEventListener("click", function() {
        if (wishlist.includes(productName)) {
            wishlist = wishlist.filter(function(item) {
                return item !== productName;
            });

            button.classList.remove("active");
            button.textContent = "♡";
        } else {
            wishlist.push(productName);

            button.classList.add("active");
            button.textContent = "♥";
        }

        localStorage.setItem("zeeShopWishlist", JSON.stringify(wishlist));

        displayWishlist();
        updateWishlistCount();
    });
});

// STEP 50: DISPLAY WISHLIST

const wishlistContainer = document.getElementById("wishlist-container");

function displayWishlist() {
    updateWishlistCount();

    wishlistContainer.innerHTML = "";

    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = `
            <p class="empty-wishlist">
                Your wishlist is currently empty.
            </p>
        `;
        return;
    }

    wishlist.forEach(function(productName) {
        const productCard = getProductCard(productName);

        if (!productCard) return;

        const price = productCard.querySelector(".add-cart-btn").dataset.price;

        const wishlistProduct = document.createElement("div");
        wishlistProduct.className = "wishlist-product";

        wishlistProduct.innerHTML = `
            <h3>${productName}</h3>
            <p>₹${price}</p>
            <button class="wishlist-add-cart">Add to Cart</button>
            <button class="wishlist-remove">Remove</button>
        `;

        wishlistProduct.querySelector(".wishlist-add-cart").addEventListener("click", function() {
            addProductToCart(productName, price);
        });

        wishlistProduct.querySelector(".wishlist-remove").addEventListener("click", function() {
            wishlist = wishlist.filter(function(item) {
                return item !== productName;
            });

            localStorage.setItem(
                "zeeShopWishlist",
                JSON.stringify(wishlist)
            );

            displayWishlist();

            const heartButton = productCard.querySelector(".wishlist-btn");

            heartButton.classList.remove("active");
            heartButton.textContent = "♡";
        });

        wishlistContainer.appendChild(wishlistProduct);
    });
}

displayWishlist();
updateWishlistCount();
// STEP 61.3: COUPON CODE FUNCTIONALITY

let appliedDiscount = 0;

const couponInput = document.getElementById("coupon-code");
const applyCouponButton = document.getElementById("apply-coupon-btn");
const couponMessage = document.getElementById("coupon-message");
const discountAmount = document.getElementById("discount-amount");

applyCouponButton.addEventListener("click", function() {
    const couponCode = couponInput.value.trim().toUpperCase();

    if (couponCode === "ZEE10") {
        appliedDiscount = 10;
        couponMessage.textContent = "Congratulations! 10% discount applied.";
        couponMessage.style.color = "#198754";
    } 
    else if (couponCode === "ZEE20") {
        appliedDiscount = 20;
        couponMessage.textContent = "Congratulations! 20% discount applied.";
        couponMessage.style.color = "#198754";
    } 
    else {
        appliedDiscount = 0;
        couponMessage.textContent = "Invalid coupon code. Please try again.";
        couponMessage.style.color = "#dc3545";
    }

    updateCheckoutTotal();
});

// UPDATE CHECKOUT TOTAL

function updateCheckoutTotal() {
    const total = cart.reduce(function(sum, product) {
        return sum + product.price * product.quantity;
    }, 0);

    const discount = total * appliedDiscount / 100;
    const finalTotal = total - discount;

    discountAmount.textContent =
        "Discount: ₹" + discount.toFixed(2);

    checkoutTotal.textContent =
        "Total: ₹" + finalTotal.toFixed(2);
}

// STEP 51: CHECKOUT ORDER SUMMARY

const checkoutButton = document.getElementById("checkout-btn");
const checkoutSection = document.getElementById("checkout-section");
const checkoutOrderSummary = document.getElementById("checkout-order-summary");
const checkoutTotal = document.getElementById("checkout-total");

checkoutButton.addEventListener("click", function() {
    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    checkoutOrderSummary.innerHTML = "";

    cart.forEach(function(product) {
        const item = document.createElement("p");

        item.textContent =
            product.name + " × " + product.quantity +
            " = ₹" + product.price * product.quantity;

        checkoutOrderSummary.appendChild(item);
    });

    const total = cart.reduce(function(sum, product) {
        return sum + product.price * product.quantity;
    }, 0);

    updateCheckoutTotal();

    checkoutSection.style.display = "block";

    checkoutSection.scrollIntoView({
        behavior: "smooth"
    });
});

// STEP 60.8: PLACE ORDER AND REDUCE STOCK

const checkoutForm = document.getElementById("checkout-form");

checkoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    // CHECK ALL PRODUCTS BEFORE REDUCING STOCK

    for (const product of cart) {
        const productCard = getProductCard(product.name);

        if (!productCard) {
            alert("Product not found: " + product.name);
            return;
        }

        const availableStock = Number(
            productCard.querySelector(".stock-info").dataset.stock
        );

        if (product.quantity > availableStock) {
            alert(
                "Sorry! Only " + availableStock +
                " units of " + product.name + " are available."
            );
            return;
        }
    }

    const customerName =
        document.getElementById("customer-name").value;

    // REDUCE STOCK AFTER VALIDATION

    cart.forEach(function(product) {
        savedStock[product.name] -= product.quantity;
    });

    saveStock();
    updateStockElements();

    alert(
        "Thank you, " + customerName +
        "! Your order has been placed successfully."
    );

    // SAVE ORDER HISTORY

    let orders = JSON.parse(
        localStorage.getItem("zeeShopOrders")
    ) || [];

    const newOrder = {
        orderId: Date.now(),
        customerName: customerName,
        status: "Processing",

        items: cart.map(function(product) {
            return {
                name: product.name,
                price: product.price,
                quantity: product.quantity
            };
        }),

       total: cart.reduce(function(sum, product) {
    return sum + product.price * product.quantity;
}, 0) * (1 - appliedDiscount / 100),

discountPercentage: appliedDiscount,

        date: new Date().toLocaleString()
    };

    orders.push(newOrder);

    localStorage.setItem(
        "zeeShopOrders",
        JSON.stringify(orders)
    );

    cart = [];

    saveCart();
    displayCart();

    checkoutForm.reset();
// STEP 61.6: RESET COUPON

appliedDiscount = 0;

couponInput.value = "";
couponMessage.textContent = "";
discountAmount.textContent = "Discount: ₹0";
    checkoutSection.style.display = "none";

    displayOrderHistory();
});

// STEP 52: DISPLAY ORDER HISTORY

function displayOrderHistory() {
    const orderHistoryList =
        document.getElementById("order-history-list");

    let orders = JSON.parse(
        localStorage.getItem("zeeShopOrders")
    ) || [];

    orderHistoryList.innerHTML = "";

    if (orders.length === 0) {
        orderHistoryList.innerHTML =
            "<p>No previous orders found.</p>";
        return;
    }

    orders.forEach(function(order) {
        const orderCard = document.createElement("div");
        orderCard.classList.add("order-card");

        let itemsHTML = "";

        order.items.forEach(function(item) {
            itemsHTML += `
                <p>
                    ${item.name} × ${item.quantity}
                    = ₹${item.price * item.quantity}
                </p>
            `;
        });

        orderCard.innerHTML = `
            <h3>Order ID: ${order.orderId}</h3>
            <p><strong>Customer:</strong> ${order.customerName}</p>
            <p><strong>Date:</strong> ${order.date}</p>

            <p>
                <strong>Order Status:</strong>
                <span class="order-status ${(order.status || "Processing").toLowerCase()}">
                    ${order.status || "Processing"}
                </span>
            </p>

            <label>Update Status:</label>

            <select onchange="updateOrderStatus(${order.orderId}, this.value)">
                <option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
                <option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
                <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
            </select>

            <h4>Products:</h4>
            ${itemsHTML}

            <h3>Total: ₹${order.total}</h3>

            <button class="remove-order-btn"
                onclick="removeOrder(${order.orderId})">
                Remove Order
            </button>
        `;

        orderHistoryList.appendChild(orderCard);
    });
}

displayOrderHistory();

// STEP 53: HEADER ORDERS BUTTON

const headerOrdersButton = document.getElementById("header-orders-btn");

headerOrdersButton.addEventListener("click", function() {
    document.getElementById("order-history-section").scrollIntoView({
        behavior: "smooth"
    });
});

// STEP 54: REMOVE ORDER

function removeOrder(orderId) {
    let orders = JSON.parse(
        localStorage.getItem("zeeShopOrders")
    ) || [];

    const confirmDelete = confirm(
        "Are you sure you want to remove this order?"
    );

    if (!confirmDelete) return;

    orders = orders.filter(function(order) {
        return order.orderId !== orderId;
    });

    localStorage.setItem(
        "zeeShopOrders",
        JSON.stringify(orders)
    );

    displayOrderHistory();

    alert("Order removed successfully!");
}

// STEP 56: UPDATE ORDER STATUS

function updateOrderStatus(orderId, newStatus) {
    let orders = JSON.parse(
        localStorage.getItem("zeeShopOrders")
    ) || [];

    orders = orders.map(function(order) {
        if (order.orderId === orderId) {
            order.status = newStatus;
        }

        return order;
    });

    localStorage.setItem(
        "zeeShopOrders",
        JSON.stringify(orders)
    );

    displayOrderHistory();

    alert("Order status updated to " + newStatus);
}

// STEP 58: ACCOUNT SECTION

const headerAccountButton = document.getElementById("header-account-btn");
const accountSection = document.getElementById("account-section");

headerAccountButton.addEventListener("click", function() {
    accountSection.style.display = "block";

    accountSection.scrollIntoView({
        behavior: "smooth"
    });
});

// ACCOUNT REGISTRATION

const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const customerName =
        document.getElementById("customer-name").value;

    const customerEmail =
        document.getElementById("customer-email").value;

    const customerAccount = {
        name: customerName,
        email: customerEmail
    };

    localStorage.setItem(
        "zeeShopAccount",
        JSON.stringify(customerAccount)
    );

    alert("Account created successfully!");

    displayAccount();
});

// DISPLAY ACCOUNT DETAILS

function displayAccount() {
    const accountContent = document.getElementById("account-content");

    const savedAccount = JSON.parse(
        localStorage.getItem("zeeShopAccount")
    );

    if (savedAccount) {
        accountContent.innerHTML = `
            <h3>Welcome, ${savedAccount.name}!</h3>
            <p><strong>Name:</strong> ${savedAccount.name}</p>
            <p><strong>Email:</strong> ${savedAccount.email}</p>

            <button onclick="logoutAccount()">
                Logout
            </button>
        `;
    }
}

// LOGOUT

function logoutAccount() {
    localStorage.removeItem("zeeShopAccount");

    alert("You have logged out successfully!");

    location.reload();
}

displayAccount();

// STEP 59: PRODUCT REVIEWS

const reviewForm = document.getElementById("review-form");

reviewForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const productName = document.getElementById("review-product").value;
    const rating = document.getElementById("review-rating").value;
    const customerName = document.getElementById("review-name").value;
    const reviewMessage = document.getElementById("review-message").value;

    let reviews = JSON.parse(
        localStorage.getItem("zeeShopReviews")
    ) || [];

    const newReview = {
        product: productName,
        rating: Number(rating),
        name: customerName,
        message: reviewMessage,
        date: new Date().toLocaleDateString()
    };

    reviews.push(newReview);

    localStorage.setItem(
        "zeeShopReviews",
        JSON.stringify(reviews)
    );

    alert("Your review has been submitted!");

    reviewForm.reset();

    displayReviews();
    displayProductRatings();
});

// DISPLAY CUSTOMER REVIEWS

function displayReviews() {
    const reviewsContainer = document.getElementById("reviews-container");

    const reviews = JSON.parse(
        localStorage.getItem("zeeShopReviews")
    ) || [];

    if (reviews.length === 0) {
        reviewsContainer.innerHTML = "<p>No reviews yet.</p>";
        return;
    }

    reviewsContainer.innerHTML = "";

    reviews.forEach(function(review) {
        const reviewCard = document.createElement("div");

        reviewCard.className = "review-card";

        reviewCard.innerHTML = `
            <h3>${review.product}</h3>
            <p class="review-stars">${"⭐".repeat(review.rating)}</p>
            <p><strong>${review.name}</strong></p>
            <p>${review.message}</p>
            <small>${review.date}</small>
        `;

        reviewsContainer.appendChild(reviewCard);
    });
}

displayReviews();

// CALCULATE AVERAGE PRODUCT RATINGS

function calculateAverageRating(productName) {
    const reviews = JSON.parse(
        localStorage.getItem("zeeShopReviews")
    ) || [];

    const productReviews = reviews.filter(function(review) {
        return review.product === productName;
    });

    if (productReviews.length === 0) return null;

    const totalRating = productReviews.reduce(function(sum, review) {
        return sum + Number(review.rating);
    }, 0);

    return totalRating / productReviews.length;
}

// DISPLAY PRODUCT RATINGS

function displayProductRatings() {
    const products = [
        "Wireless Headphones",
        "Smart Watch",
        "Running Shoes",
        "Travel Backpack"
    ];

    products.forEach(function(productName) {
        const ratingId =
            "rating-" + productName.replaceAll(" ", "-");

        const ratingElement = document.getElementById(ratingId);

        if (ratingElement) {
            const averageRating =
                calculateAverageRating(productName);

            if (averageRating === null) {
                ratingElement.textContent = "No ratings yet";
            } else {
                const roundedRating =
                    Math.round(averageRating * 2) / 2;

                const fullStars = Math.floor(roundedRating);
                const halfStar = roundedRating % 1 === 0.5;

                const emptyStars =
                    5 - fullStars - (halfStar ? 1 : 0);

                ratingElement.textContent =
                    "⭐".repeat(fullStars) +
                    (halfStar ? "½" : "") +
                    "☆".repeat(emptyStars) +
                    " (" + averageRating.toFixed(1) + ")";
            }
        }
    });
}

displayProductRatings();
// STEP 62.3: CONTACT FORM FUNCTIONALITY

const contactForm = document.getElementById("contact-form");

contactForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const contactName =
        document.getElementById("contact-name").value;

    const contactEmail =
        document.getElementById("contact-email").value;

    const contactSubject =
        document.getElementById("contact-subject").value;

    const contactMessage =
        document.getElementById("contact-message").value;

    const newContactMessage = {
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage,
        date: new Date().toLocaleString()
    };

    let messages = JSON.parse(
        localStorage.getItem("zeeShopMessages")
    ) || [];

    messages.push(newContactMessage);

    localStorage.setItem(
        "zeeShopMessages",
        JSON.stringify(messages)
    );

    alert("Thank you! Your message has been submitted successfully.");

    contactForm.reset();
});