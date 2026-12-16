"use strict";

/* =========================================
   RESTAURANT ADMIN DASHBOARD
   SUPABASE CONNECTED VERSION
========================================= */

/* STORAGE */

const PRODUCTS_KEY = "restaurantProducts";
const SETTINGS_KEY = "restaurantSettings";
const SLUG_KEY = "restaurantSlug";
/* DEFAULT SETTINGS */

const defaultSettings = {
    name: "MAISON",
    logo: "M",
    announcement: "Fresh food, made with love. Order today!",
    heroEyebrow: "WELCOME TO OUR RESTAURANT",
    heroTitle: "Good Food. Great Moments.",
    heroDescription: "Discover delicious meals prepared with fresh ingredients and served with passion.",
    heroImage: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85",
    aboutTitle: "A Passion for Great Food",
    aboutDescription: "We believe every meal should be special. Our team prepares delicious food using carefully selected ingredients, bringing people together around the table.",
    aboutImage: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=85",
    whatsapp: "212600000000",
    phone: "+212 600 000 000",
    address: "Your restaurant address",
    hours: "Every day: 10:00 - 23:00",
    currency: "MAD",
    currencyPosition: "after",
    footerDescription: "Good food brings people together."
};

/* STATE */

let products = [];
let settings = {};
let toastTimer = null;
let currentUser = null;
let currentRestaurantId = null;
let currentRestaurantSlug = "";

function createStoreLink(slug) {
    if (!slug) return "";

    const url = new URL("index.html", window.location.href);
    url.searchParams.set("restaurant", slug);

    return url.href;
}

function updateStoreLink() {
    const slugInput = getElement("setting-slug");
    const linkInput = getElement("setting-store-link");

    if (slugInput) {
        slugInput.value = currentRestaurantSlug;
    }

    if (linkInput) {
        linkInput.value = createStoreLink(currentRestaurantSlug);
    }

    const headerLink = getElement("header-store-link");

    if (headerLink) {
        headerLink.href = createStoreLink(currentRestaurantSlug);
    }

    const sidebarLink = getElement("sidebar-store-link");

    if (sidebarLink) {
        sidebarLink.href = createStoreLink(currentRestaurantSlug);
    }

    console.log("VIEW STORE LINK:", headerLink?.href);
}

function normalizeSlug(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

/* HELPERS */

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);

        if (!saved) return fallback;

        return JSON.parse(saved);
    } catch (error) {
        console.error("Storage read error:", error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Storage save error:", error);
        showToast("Could not save data.");
        return false;
    }
}

/* TOAST */

function showToast(message) {
    const toast = getElement("admin-toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* PRICE */

function formatPrice(price) {
    const amount = Number(price) || 0;

    const formatted = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 2
    }).format(amount);

    const currency = String(settings.currency || "MAD");

    return settings.currencyPosition === "before"
        ? `${currency} ${formatted}`
        : `${formatted} ${currency}`;
}

/* SIDEBAR NAME */

function updateSidebarName() {
    const name = getElement("sidebar-store-name");

    if (name) {
        name.textContent = settings.name || "RESTAURANT";
    }
}

/* SETTINGS */

async function loadLocalSettings() {
    const { data, error } = await supabaseClient
        .from("restaurants")
        .select("*")
        .eq("id", currentRestaurantId)
        .maybeSingle();

    if (error || !data) {
        console.error("Settings load error:", error);

        const savedSettings = readStorage(SETTINGS_KEY, {});
        settings = {
            ...defaultSettings,
            ...(savedSettings && typeof savedSettings === "object"
                && !Array.isArray(savedSettings)
                ? savedSettings
                : {})
        };
currentRestaurantSlug = readStorage(SLUG_KEY, "");
        return;
    }
currentRestaurantSlug = data.slug || "";
saveStorage(SLUG_KEY, currentRestaurantSlug);
console.log("ADMIN RESTAURANT SLUG:", currentRestaurantSlug);
    settings = {
        ...defaultSettings,
        name: data.name || defaultSettings.name,
        logo: data.logo || defaultSettings.logo,
        phone: data.phone || "",
        whatsapp: data.whatsapp || "",
        address: data.address || "",
        hours: data.hours || "",
        currency: data.currency || defaultSettings.currency,
        currencyPosition: data.currency_position || "right",
        announcement: data.announcement || "",
        heroEyebrow: data.hero_eyebrow || "",
        heroTitle: data.hero_title || "",
        heroDescription: data.hero_description || "",
        heroImage: data.hero_image || "",
        aboutTitle: data.about_title || "",
        aboutImage: data.about_image || "",
        aboutDescription: data.about_description || "",
        footerDescription: data.footer_description || ""
    };

    saveSettings();
}

function saveSettings() {
    return saveStorage(SETTINGS_KEY, settings);
}

/* SUPABASE PRODUCT MAPPING */

function mapDatabaseProducts(data) {
    return (data || []).map(item => ({
        id: item.id,
        name: item.name || "",
        category: item.category || "",
        price: Number(item.price) || 0,
        image: item.image || "",
        description: item.description || "",
        badge: item.badge || "",
        available: item.available !== false
    }));
}

/* LOAD PRODUCTS */

async function loadProductsFromSupabase() {
    if (!currentRestaurantId) {
        showToast("Restaurant account not found.");
        return false;
    }

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("restaurant_id", currentRestaurantId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Supabase products error:", error);
        showToast("Could not load products: " + error.message);
        return false;
    }

    products = mapDatabaseProducts(data);

    renderDashboard();
    renderProducts();
    renderCategoryFilter();

    return true;
}
/* =========================================
   ORDERS MANAGEMENT
========================================= */

let orders = [];
let orderItems = [];
function getOrderDateKey(value) {
    if (!value) return "";

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Casablanca",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date(value));

    const get = type =>
        parts.find(part => part.type === type)?.value || "";

    return `${get("year")}-${get("month")}-${get("day")}`;
}
function formatOrderDateTime(value) {

    if (!value) {
        return { date: "-", time: "-" };
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return { date: "-", time: "-" };
    }

    return {
        date: date.toLocaleDateString("en-GB", {
            timeZone: "Africa/Casablanca",
            day: "2-digit",
            month: "short",
            year: "numeric"
        }),

        time: date.toLocaleTimeString("en-GB", {
            timeZone: "Africa/Casablanca",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        })
    };
}
function renderOrdersTable(targetId, orderList, allItems) {
    const tbody = getElement(targetId);

    if (!tbody) return;

    if (orderList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" class="empty-table">
                    No orders found.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orderList.map(order => {
        const dateTime = formatOrderDateTime(order.created_at);

        const items = allItems.filter(item =>
            String(item.order_id) === String(order.id)
        );

        const itemsHTML = items.length
            ? items.map(item =>
                `${escapeHTML(item.product_name)} × ${Number(item.quantity) || 0}`
            ).join("<br>")
            : "No items";

        return `
            <tr>
                <td>${dateTime.date}</td>
                <td>${dateTime.time}</td>
                <td>${escapeHTML(order.customer_name || "-")}</td>
                <td>${escapeHTML(order.customer_phone || "-")}</td>
                <td>${itemsHTML}</td>
                <td>${formatPrice(order.total)}</td>
                <td>
                    <select class="order-status-select status-${(order.status || "New").toLowerCase()}"
                        data-order-status="${escapeHTML(order.id)}">
                        <option value="New" ${order.status === "New" ? "selected" : ""}>New</option>
                        <option value="Preparing" ${order.status === "Preparing" ? "selected" : ""}>Preparing</option>
                        <option value="Ready" ${order.status === "Ready" ? "selected" : ""}>Ready</option>
                        <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
                        <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                    </select>
                </td>
                <td>
                    <a class="order-whatsapp-btn"
                        href="https://wa.me/${String(order.customer_phone || "").replace(/\D/g, "")}"
                        target="_blank" rel="noopener noreferrer">
                        WhatsApp
                    </a>
                </td>
                <td>
                    <button type="button" class="order-details-btn"
                        data-order-details="${escapeHTML(order.id)}">
                        Details
                    </button>
                </td>
                <td>
                    <button
                        type="button"
                        data-delete-order="${escapeHTML(order.id)}"
                        style="background:#dc2626;color:white;border:0;padding:8px 12px;border-radius:6px;cursor:pointer;font-weight:bold;">
                        DELETE
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}
function renderArchiveTable(archivedOrders, allItems) {
    const tbody = getElement("archive-table-body");

    if (!tbody) return;

    if (archivedOrders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">No archived orders.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = archivedOrders.map(order => {
        const dateTime = formatOrderDateTime(order.created_at);

        const items = allItems.filter(item =>
            String(item.order_id) === String(order.id)
        );

        const itemsHTML = items.length
            ? items.map(item =>
                `${escapeHTML(item.product_name)} × ${Number(item.quantity) || 0}`
            ).join("<br>")
            : "No items";

        return `
            <tr>
                <td>${dateTime.date}</td>
                <td>${dateTime.time}</td>
                <td>${escapeHTML(order.customer_name || "-")}</td>
                <td>${escapeHTML(order.customer_phone || "-")}</td>
                <td>${itemsHTML}</td>
                <td>${formatPrice(order.total)}</td>
                <td>${escapeHTML(order.status || "New")}</td>
            </tr>
        `;
    }).join("");
}
async function loadOrdersFromSupabase() {
    const tbody = getElement("orders-table-body");

    if (!tbody || !currentRestaurantId) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="7">Loading orders...</td>
        </tr>
    `;

    const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .eq("restaurant_id", currentRestaurantId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Orders loading error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="7">Could not load orders.</td>
            </tr>
        `;
        return;
    }

    orders = data || [];

    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-table">
                    No orders yet.
                </td>
            </tr>
        `;
        return;
    }

    const orderIds = orders.map(order => order.id);

    const { data: items, error: itemsError } = await supabaseClient
        .from("order_items")
        .select("*")
        .in("order_id", orderIds);

    if (itemsError) {
        console.error("Order items loading error:", itemsError);
    }

   orderItems = items || [];
const allItems = orderItems;
const todayKey = getOrderDateKey(new Date());

const todayOrders = orders.filter(order =>
    getOrderDateKey(order.created_at) === todayKey
);

const archivedOrders = orders.filter(order =>
    getOrderDateKey(order.created_at) < todayKey
);

renderOrdersTable("orders-table-body", todayOrders, allItems);

renderArchiveTable(archivedOrders, allItems);

return;
    tbody.innerHTML = orders.map(order => {
        const dateTime = formatOrderDateTime(order.created_at);

        const orderItems = allItems.filter(item =>
            String(item.order_id) === String(order.id)
        );

        const itemsHTML = orderItems.length
            ? orderItems.map(item =>
                `${escapeHTML(item.product_name)} × ${Number(item.quantity) || 0}`
            ).join("<br>")
            : "No items";

        return `
            <tr>
                <td>${dateTime.date}</td>
                <td>${dateTime.time}</td>
                <td>${escapeHTML(order.customer_name || "-")}</td>
                <td>${escapeHTML(order.customer_phone || "-")}</td>
                <td>${itemsHTML}</td>
                <td>${formatPrice(order.total)}</td>
                <td>
                  <td>
    <select
        class="order-status-select status-${(order.status || "New").toLowerCase()}"
        data-order-status="${escapeHTML(order.id)}"
    >
        <option value="New" ${order.status === "New" ? "selected" : ""}>New</option>
        <option value="Preparing" ${order.status === "Preparing" ? "selected" : ""}>Preparing</option>
        <option value="Ready" ${order.status === "Ready" ? "selected" : ""}>Ready</option>
        <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
        <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
    </select>
</td>
<td>
    <a
        href="https://wa.me/${String(order.customer_phone || "").replace(/\D/g, "")}"
        target="_blank"
        rel="noopener noreferrer"
        class="order-whatsapp-btn"
    >
        WhatsApp
    </a>
</td>
<td>
    <button
        type="button"
        class="order-details-btn"
        data-order-details="${escapeHTML(order.id)}"
    >
        Details
    </button>
</td>
            </tr>
        `;
    }).join("");
}
async function updateOrderStatus(orderId, newStatus) {
    const allowedStatuses = [
        "New",
        "Preparing",
        "Ready",
        "Delivered",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        showToast("Invalid order status", "error");
        return;
    }

    const order = orders.find(item => item.id === orderId);

    if (!order || !currentRestaurantId) {
        showToast("Order not found", "error");
        return;
    }

    const { error } = await supabaseClient
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Order status update error:", error);
        showToast("Could not update order status", "error");
        await loadOrdersFromSupabase();
        return;
    }

    order.status = newStatus;
    showToast("Order status updated successfully");
}
/* DELETE ORDER */

async function deleteOrder(orderId) {
    const order = orders.find(item =>
        String(item.id) === String(orderId)
    );

    if (!order || !currentRestaurantId) {
        showToast("Order not found.");
        return;
    }

    if (!confirm("Are you sure you want to permanently delete this order?")) {
        return;
    }

    const { error: itemsError } = await supabaseClient
        .from("order_items")
        .delete()
        .eq("order_id", orderId);

    if (itemsError) {
        console.error("Delete order items error:", itemsError);
        showToast("Could not delete order items: " + itemsError.message);
        return;
    }

    const { error } = await supabaseClient
        .from("orders")
        .delete()
        .eq("id", orderId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Delete order error:", error);
        showToast("Could not delete order: " + error.message);
        return;
    }

    showToast("Order deleted successfully.");

    await loadOrdersFromSupabase();
}
/* ORDER DETAILS */

function showOrderDetails(orderId) {
    const order = orders.find(item => item.id === orderId);

    if (!order) {
        showToast("Order not found", "error");
        return;
    }

    const items = orderItems.filter(item =>
        String(item.order_id) === String(orderId)
    );

    const body = getElement("order-details-body");
    const modal = getElement("order-details-modal");

    if (!body || !modal) return;

    const dateTime = formatOrderDateTime(order.created_at);

    body.innerHTML = `
        <h3>Customer Information</h3>

        <p><strong>Name:</strong> ${escapeHTML(order.customer_name || "-")}</p>
        <p><strong>Phone:</strong> ${escapeHTML(order.customer_phone || "-")}</p>
        <p><strong>Address:</strong> ${escapeHTML(order.customer_address || "-")}</p>
        <p><strong>Date:</strong> ${dateTime.date} - ${dateTime.time}</p>
        <p><strong>Status:</strong> ${escapeHTML(order.status || "New")}</p>

        <hr>

        <h3>Ordered Products</h3>

        ${items.length ? items.map(item => `
            <p>
                ${escapeHTML(item.product_name)}
                × ${Number(item.quantity) || 0}
                — ${formatPrice(Number(item.unit_price) * Number(item.quantity))}
            </p>
        `).join("") : "<p>No products found.</p>"}

        <hr>

        <h3>Total: ${formatPrice(order.total)}</h3>

        <p><strong>Notes:</strong> ${escapeHTML(order.notes || "No notes")}</p>
    `;

    modal.classList.add("active");
}
/* INITIALIZATION */

async function initializeAdmin() {
    await loadLocalSettings();

    applySettingsToForm();
    updateSidebarName();
    updateStoreLink();
    const loaded = await loadProductsFromSupabase();

if (!loaded) return;

await loadOrdersFromSupabase();

setupAdminEvents();

    console.log("Admin dashboard initialized successfully.");
}

/* DASHBOARD */

function renderDashboard() {
    const total = getElement("total-products");
    const available = getElement("available-products");
    const categories = getElement("total-categories");
    const recent = getElement("recent-products");

    const availableProducts = products.filter(product => {
        return product.available !== false;
    });

    const uniqueCategories = [
        ...new Set(
            products
                .map(product => String(product.category || "").trim())
                .filter(Boolean)
        )
    ];

    if (total) total.textContent = products.length;

    if (available) {
        available.textContent = availableProducts.length;
    }

    if (categories) {
        categories.textContent = uniqueCategories.length;
    }

    if (!recent) return;

    const recentProducts = [...products].slice(0, 5);

    if (recentProducts.length === 0) {
        recent.innerHTML = `
            <tr>
                <td colspan="4" class="empty-table">
                    No products yet.
                </td>
            </tr>
        `;

        return;
    }

    recent.innerHTML = recentProducts.map(product => `
        <tr>
            <td>${escapeHTML(product.name)}</td>
            <td>${escapeHTML(product.category || "-")}</td>
            <td>${formatPrice(product.price)}</td>
            <td>
                <span class="status-badge ${
                    product.available ? "available" : "unavailable"
                }">
                    ${product.available ? "Available" : "Unavailable"}
                </span>
            </td>
        </tr>
    `).join("");
}

/* PRODUCT TABLE */

function renderProducts() {
    const tbody = getElement("products-table-body");
    const search = getElement("admin-product-search");
    const filter = getElement("admin-category-filter");

    if (!tbody) return;

    const searchTerm = search
        ? search.value.trim().toLowerCase()
        : "";

    const selectedCategory = filter
        ? filter.value
        : "all";

    const filteredProducts = products.filter(product => {
        const text = [
            product.name,
            product.category,
            product.description
        ].join(" ").toLowerCase();

        const matchesSearch = text.includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all"
            || product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (filteredProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    No products found.
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML = filteredProducts.map(product => `
        <tr>
            <td>
                <img
                    class="product-table-image"
                    src="${escapeHTML(product.image || "")}"
                    alt="${escapeHTML(product.name)}"
                    onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=Food';"
                >
            </td>

            <td>${escapeHTML(product.name)}</td>

            <td>${escapeHTML(product.category || "-")}</td>

            <td>${formatPrice(product.price)}</td>

            <td>
                <span class="status-badge ${
                    product.available ? "available" : "unavailable"
                }">
                    ${product.available ? "Available" : "Unavailable"}
                </span>
            </td>

            <td>
                <div class="table-actions">

                    <button
                        type="button"
                        class="edit-button"
                        data-edit-product="${escapeHTML(product.id)}">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="toggle-button"
                        data-toggle-product="${escapeHTML(product.id)}">
                        ${product.available ? "Hide" : "Show"}
                    </button>

                    <button
                        type="button"
                        class="delete-button"
                        data-delete-product="${escapeHTML(product.id)}">
                        Delete
                    </button>

                </div>
            </td>
        </tr>
    `).join("");
}

/* CATEGORY FILTER */

function renderCategoryFilter() {
    const filter = getElement("admin-category-filter");

    if (!filter) return;

    const currentValue = filter.value || "all";

    const categories = [
        ...new Set(
            products
                .map(product => String(product.category || "").trim())
                .filter(Boolean)
        )
    ];

    filter.innerHTML = `
        <option value="all">All Categories</option>

        ${categories.map(category => `
            <option value="${escapeHTML(category)}">
                ${escapeHTML(category)}
            </option>
        `).join("")}
    `;

    filter.value = categories.includes(currentValue)
        ? currentValue
        : "all";
}

/* PRODUCT MODAL */

function openProductModal(product = null) {
    const modal = getElement("product-modal");
    const form = getElement("product-form");
    const title = getElement("product-modal-title");

    if (!modal || !form) return;

    form.reset();

    getElement("product-id").value = product
        ? String(product.id)
        : "";

    getElement("product-name").value = product
        ? product.name
        : "";

    getElement("product-category").value = product
        ? product.category || ""
        : "";

    getElement("product-price").value = product
        ? product.price
        : "";

    getElement("product-image").value = product
        ? product.image || ""
        : "";

    getElement("product-description").value = product
        ? product.description || ""
        : "";

    getElement("product-badge").value = product
        ? product.badge || ""
        : "";

    getElement("product-available").checked = product
        ? product.available !== false
        : true;

    if (title) {
        title.textContent = product
            ? "Edit Product"
            : "Add Product";
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
}

/* EDIT PRODUCT */

function editProduct(id) {
    const product = products.find(
        item => String(item.id) === String(id)
    );

    if (!product) {
        showToast("Product not found.");
        return;
    }

    openProductModal(product);
}

/* CLOSE MODAL */

function closeProductModal() {
    const modal = getElement("product-modal");

    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";
}

/* ADD / UPDATE PRODUCT */

async function handleProductSubmit(event) {
    event.preventDefault();

    const form = getElement("product-form");

    const id = getElement("product-id").value;
    const name = getElement("product-name").value.trim();
    const category = getElement("product-category").value.trim();
    const price = Number(getElement("product-price").value);
    const image = getElement("product-image").value.trim();
    const description = getElement("product-description").value.trim();
    const badge = getElement("product-badge").value.trim();
    const available = getElement("product-available").checked;

    if (!name || !category || !Number.isFinite(price) || price < 0) {
        showToast("Please enter valid product information.");
        return;
    }

    if (!currentRestaurantId) {
        showToast("Restaurant account not found.");
        return;
    }

    const productData = {
        restaurant_id: currentRestaurantId,
        name,
        category,
        price,
        image,
        description,
        badge,
        available
    };

    const button = form.querySelector("button[type='submit']");

    if (button) button.disabled = true;

    try {
        let result;

        if (id) {
            result = await supabaseClient
                .from("products")
                .update(productData)
                .eq("id", id)
                .eq("restaurant_id", currentRestaurantId);
        } else {
            result = await supabaseClient
                .from("products")
                .insert(productData);
        }

        if (result.error) {
            console.error("Save product error:", result.error);
            showToast("Could not save product: " + result.error.message);
            return;
        }

        const loaded = await loadProductsFromSupabase();

        if (!loaded) return;

        closeProductModal();

        showToast(
            id
                ? "Product updated successfully."
                : "Product added successfully."
        );

    } catch (error) {
        console.error("Product save error:", error);
        showToast("An unexpected error occurred.");
    } finally {
        if (button) button.disabled = false;
    }
}

/* DELETE PRODUCT */

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    const { error } = await supabaseClient
        .from("products")
        .delete()
        .eq("id", id)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Delete product error:", error);
        showToast("Could not delete product: " + error.message);
        return;
    }

    const loaded = await loadProductsFromSupabase();

    if (loaded) {
        showToast("Product deleted successfully.");
    }
}

/* AVAILABILITY */

async function toggleProductAvailability(id) {
    const product = products.find(
        item => String(item.id) === String(id)
    );

    if (!product) {
        showToast("Product not found.");
        return;
    }

    const newAvailability = !product.available;

    const { error } = await supabaseClient
        .from("products")
        .update({
            available: newAvailability
        })
        .eq("id", id)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Availability update error:", error);
        showToast("Could not update availability: " + error.message);
        return;
    }

    const loaded = await loadProductsFromSupabase();

    if (loaded) {
        showToast("Product availability updated.");
    }
}

/* SETTINGS FORM */

function applySettingsToForm() {
    const fields = {
        "setting-slug": currentRestaurantSlug,
        "setting-name": settings.name,
        "setting-logo": settings.logo,
        "setting-phone": settings.phone,
        "setting-whatsapp": settings.whatsapp,
        "setting-address": settings.address,
        "setting-hours": settings.hours,
        "setting-currency": settings.currency,
        "setting-currency-position": settings.currencyPosition,
        "setting-announcement": settings.announcement,
        "setting-hero-eyebrow": settings.heroEyebrow,
        "setting-hero-title": settings.heroTitle,
        "setting-hero-description": settings.heroDescription,
        "setting-hero-image": settings.heroImage,
        "setting-about-title": settings.aboutTitle,
        "setting-about-image": settings.aboutImage,
        "setting-about-description": settings.aboutDescription,
        "setting-footer-description": settings.footerDescription
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = getElement(id);

        if (element) {
            element.value = value ?? "";
        }
    });
}

/* SAVE SETTINGS */

async function handleSettingsSubmit(event) {
    event.preventDefault();

    const fields = {
        name: "setting-name",
        logo: "setting-logo",
        phone: "setting-phone",
        whatsapp: "setting-whatsapp",
        address: "setting-address",
        hours: "setting-hours",
        currency: "setting-currency",
        currencyPosition: "setting-currency-position",
        announcement: "setting-announcement",
        heroEyebrow: "setting-hero-eyebrow",
        heroTitle: "setting-hero-title",
        heroDescription: "setting-hero-description",
        heroImage: "setting-hero-image",
        aboutTitle: "setting-about-title",
        aboutImage: "setting-about-image",
        aboutDescription: "setting-about-description",
        footerDescription: "setting-footer-description"
    };

    const updatedSettings = { ...settings };

    Object.entries(fields).forEach(([key, id]) => {
        const element = getElement(id);

        if (element) {
            updatedSettings[key] = element.value.trim();
        }
    });

    const slugInput = getElement("setting-slug");
    const newSlug = normalizeSlug(slugInput?.value);

    if (!updatedSettings.name) {
        showToast("Restaurant name is required.");
        return;
    }

    if (!newSlug) {
        showToast("Please enter a valid store URL name.");
        return;
    }

    const databaseSettings = {
        name: updatedSettings.name,
        logo: updatedSettings.logo,
        phone: updatedSettings.phone,
        whatsapp: updatedSettings.whatsapp,
        address: updatedSettings.address,
        hours: updatedSettings.hours,
        currency: updatedSettings.currency,
        currency_position: updatedSettings.currencyPosition,
        announcement: updatedSettings.announcement,
        hero_eyebrow: updatedSettings.heroEyebrow,
        hero_title: updatedSettings.heroTitle,
        hero_description: updatedSettings.heroDescription,
        hero_image: updatedSettings.heroImage,
        about_title: updatedSettings.aboutTitle,
        about_image: updatedSettings.aboutImage,
        about_description: updatedSettings.aboutDescription,
        footer_description: updatedSettings.footerDescription,
        slug: newSlug
    };

    try {
        const { error } = await supabaseClient
            .from("restaurants")
            .update(databaseSettings)
            .eq("id", currentRestaurantId);

        if (error) {
            console.error("Settings update error:", error);

            if (error.code === "23505") {
                showToast("This store URL is already in use.");
            } else {
                showToast("Could not save settings: " + error.message);
            }

            return;
        }

        settings = {
            ...defaultSettings,
            ...updatedSettings
        };

        currentRestaurantSlug = newSlug;
saveStorage(SLUG_KEY, currentRestaurantSlug);
        if (!saveSettings()) return;

        updateSidebarName();
        updateStoreLink();

        showToast("Store settings saved successfully.");

    } catch (error) {
        console.error("Settings error:", error);
        showToast("Something went wrong.");
    }
}

/* NAVIGATION */

function showSection(sectionName) {
    const sections = document.querySelectorAll(".admin-section");
    const buttons = document.querySelectorAll(".nav-link");

    const target = getElement(`${sectionName}-section`);

    if (!target) return;

    sections.forEach(section => {
        section.classList.remove("active");
    });

    buttons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === sectionName
        );
    });

    target.classList.add("active");

   const titles = {
    dashboard: "Dashboard",
    products: "Products",
    orders: "Orders",
    archive: "Archive",
    settings: "Store Settings"
};

    const pageTitle = getElement("page-title");

    if (pageTitle) {
        pageTitle.textContent = titles[sectionName] || "Dashboard";
    }

    closeSidebar();
}

/* SIDEBAR */

function toggleSidebar() {
    const sidebar = getElement("sidebar");

    if (sidebar) {
        sidebar.classList.toggle("open");
    }
}

function closeSidebar() {
    const sidebar = getElement("sidebar");

    if (sidebar) {
        sidebar.classList.remove("open");
    }
}

/* REFRESH */

function refreshAdmin() {
    renderDashboard();
    renderCategoryFilter();
    renderProducts();
}

/* EVENTS */

function setupAdminEvents() {

    getElement("orders-table-body")?.addEventListener("change", event => {
        const select = event.target.closest("[data-order-status]");

        if (select) {
            select.className = `order-status-select status-${select.value.toLowerCase()}`;

            updateOrderStatus(
                select.dataset.orderStatus,
                select.value
            );
        }
    });

    getElement("orders-table-body")?.addEventListener("click", event => {
        const button = event.target.closest("[data-order-details]");

        if (button) {
            showOrderDetails(button.dataset.orderDetails);
        }
    });

    // NEW DELETE ORDER LISTENER
    getElement("orders-table-body")?.addEventListener("click", event => {
        const button = event.target.closest("[data-delete-order]");

        if (button) {
            deleteOrder(button.dataset.deleteOrder);
        }
    });
    // END DELETE ORDER LISTENER

    getElement("close-order-details")?.addEventListener("click", () => {
        getElement("order-details-modal")?.classList.remove("active");
    });

    /* NAVIGATION */

    document.querySelectorAll("[data-section]").forEach(button => {
        button.addEventListener("click", () => {
            showSection(button.dataset.section);
        });
    });

    document.querySelectorAll("[data-open-section]").forEach(button => {
        button.addEventListener("click", () => {
            showSection(button.dataset.openSection);
        });
    });

    /* SIDEBAR */

    getElement("sidebar-toggle")?.addEventListener(
        "click",
        toggleSidebar
    );

    /* ADD PRODUCT */

    getElement("add-product-button")?.addEventListener(
        "click",
        () => openProductModal()
    );

    /* PRODUCT FORM */

    getElement("product-form")?.addEventListener(
        "submit",
        handleProductSubmit
    );

    /* SETTINGS FORM */

    getElement("settings-form")?.addEventListener(
        "submit",
        handleSettingsSubmit
    );

    /* STORE LINK */

    getElement("setting-slug")?.addEventListener("input", event => {
        const slug = normalizeSlug(event.target.value);
        const linkInput = getElement("setting-store-link");

        if (linkInput) {
            linkInput.value = createStoreLink(slug);
        }
    });

    getElement("copy-store-link")?.addEventListener("click", async () => {
        const link = getElement("setting-store-link")?.value;

        if (!link) {
            showToast("Store link is not available.");
            return;
        }

        try {
            await navigator.clipboard.writeText(link);
            showToast("Store link copied successfully.");
        } catch (error) {
            showToast("Could not copy the link.");
        }
    });

    /* CLOSE MODAL */

    document.querySelectorAll("[data-close-product-modal]").forEach(button => {
        button.addEventListener("click", closeProductModal);
    });

    getElement("product-modal")?.addEventListener("click", event => {
        if (event.target.id === "product-modal") {
            closeProductModal();
        }
    });

    /* PRODUCT ACTIONS */

    getElement("products-table-body")?.addEventListener("click", event => {

        const editButton = event.target.closest("[data-edit-product]");
        const deleteButton = event.target.closest("[data-delete-product]");
        const toggleButton = event.target.closest("[data-toggle-product]");

        if (editButton) {
            editProduct(editButton.dataset.editProduct);
        }

        if (deleteButton) {
            deleteProduct(deleteButton.dataset.deleteProduct);
        }

        if (toggleButton) {
            toggleProductAvailability(toggleButton.dataset.toggleProduct);
        }
    });

    /* SEARCH */

    getElement("admin-product-search")?.addEventListener("input", () => {
        renderProducts();
    });

    /* CATEGORY FILTER */

    getElement("admin-category-filter")?.addEventListener("change", () => {
        renderProducts();
    });

    /* ESCAPE */

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeProductModal();
            closeSidebar();
        }
    });
}

/* =========================================
   SUPABASE AUTHENTICATION
========================================= */

async function startAdmin() {
    const loginScreen = getElement("login-screen");
    const loginError = getElement("login-error");
    const loginForm = getElement("login-form");

    if (!window.supabase || !window.supabase.createClient) {
        if (loginError) {
            loginError.textContent = "Supabase library not loaded.";
        }
        return;
    }

    if (typeof supabaseClient === "undefined") {
        if (loginError) {
            loginError.textContent = "Supabase configuration missing.";
        }
        return;
    }

    async function openDashboard(user) {
        currentUser = user;

        const { data, error } = await supabaseClient
            .from("restaurants")
            .select("id")
            .eq("owner_id", user.id)
            .maybeSingle();

        if (error || !data) {
            if (loginError) {
                loginError.textContent = error
                    ? error.message
                    : "Restaurant not found for this account.";
            }

            await supabaseClient.auth.signOut();
            return;
        }

        currentRestaurantId = data.id;

        if (loginScreen) {
            loginScreen.style.display = "none";
        }

        await initializeAdmin();
    }

    const { data: sessionData, error: sessionError } =
        await supabaseClient.auth.getSession();

    if (sessionError) {
        if (loginError) {
            loginError.textContent = sessionError.message;
        }
        return;
    }

    if (sessionData.session) {
        await openDashboard(sessionData.session.user);
    } else if (loginScreen) {
        loginScreen.style.display = "flex";
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const email = getElement("login-email").value.trim();
            const password = getElement("login-password").value;

            const button = loginForm.querySelector("button[type='submit']");

            if (loginError) loginError.textContent = "";
            if (button) button.disabled = true;

            try {
                const { data, error } = await supabaseClient.auth
                    .signInWithPassword({
                        email,
                        password
                    });

                if (error) {
                    if (loginError) {
                        loginError.textContent = error.message;
                    }
                    return;
                }

                await openDashboard(data.user);

            } catch (error) {
                console.error("Login error:", error);

                if (loginError) {
                    loginError.textContent = "An unexpected login error occurred.";
                }

            } finally {
                if (button) button.disabled = false;
            }
        });
    }
}

/* START */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startAdmin);
} else {
    startAdmin();
}
/* LOGOUT */

const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", async () => {

        logoutButton.disabled = true;

        try {
            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                throw error;
            }

            window.location.reload();

        } catch (error) {
            console.error("Logout error:", error);

            document.getElementById("login-error").textContent =
                "Logout failed. Please try again.";

            logoutButton.disabled = false;
        }

    });
}
