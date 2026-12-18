"use strict";

/* =========================================
   RESTAURANT ADMIN DASHBOARD
   SUPABASE CONNECTED VERSION
   ORDER QR CODE MANAGEMENT
   ACCOUNT SETTINGS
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
    footerDescription: "Good food brings people together.",

    deliveryEnabled: true,
    dineInEnabled: false,
    takeawayEnabled: false,

    loyaltyEnabled: false
};

/* STATE */

let products = [];
let settings = {};
let toastTimer = null;
let currentUser = null;
let currentRestaurantId = null;
let currentRestaurantSlug = "";

let orders = [];
let orderItems = [];

let currentQRCodeTable = null;
let currentQRCodeOrder = null;
let qrLibraryPromise = null;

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

function normalizeSlug(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

/* STORE LINKS */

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

/* =========================================
   ACCOUNT SETTINGS
========================================= */

/* DISPLAY CURRENT EMAIL */

function loadAccountSettings() {
    const emailInput = getElement("account-current-email");

    if (emailInput) {
        emailInput.value = currentUser?.email || "";
    }
}

/* CHANGE EMAIL */

async function handleChangeEmail(event) {
    event.preventDefault();

    const form = getElement("change-email-form");

    const newEmail = getElement("account-new-email")?.value
        .trim()
        .toLowerCase();

    const password = getElement("account-email-password")?.value;

    const button = form?.querySelector("button[type='submit']");

    if (!currentUser?.email || !newEmail || !password) {
        showToast("Please complete all email fields.");
        return;
    }

    if (newEmail === currentUser.email.toLowerCase()) {
        showToast("New email is the same as your current email.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        showToast("Please enter a valid email address.");
        return;
    }

    if (button) button.disabled = true;

    try {
        const originalUserId = currentUser.id;

        const { data: loginData, error: verifyError } =
            await supabaseClient.auth.signInWithPassword({
                email: currentUser.email,
                password
            });

        if (verifyError) {
            showToast("Current password is incorrect.");
            return;
        }

        if (loginData.user.id !== originalUserId) {
            showToast("Account verification failed. Please log in again.");
            await supabaseClient.auth.signOut();
            return;
        }

        const { data, error } =
            await supabaseClient.auth.updateUser({
                email: newEmail
            });

        if (error) {
            console.error("Email update error:", error);
            showToast("Could not update email: " + error.message);
            return;
        }

        if (data?.user) {
            currentUser = data.user;
        }

        form.reset();
        loadAccountSettings();

        showToast(
            "Email change requested. Check your email inboxes for confirmation."
        );

    } catch (error) {
        console.error("Email update error:", error);
        showToast("Could not update email.");

    } finally {
        if (button) button.disabled = false;
    }
}
/* CHANGE PASSWORD */

async function handleChangePassword(event) {
    event.preventDefault();

    const form = getElement("change-password-form");

    const currentPassword =
        getElement("account-password-current")?.value;

    const newPassword =
        getElement("account-password-new")?.value;

    const confirmPassword =
        getElement("account-password-confirm")?.value;

    const button = form?.querySelector("button[type='submit']");

    if (
        !currentUser?.email ||
        !currentPassword ||
        !newPassword ||
        !confirmPassword
    ) {
        showToast("Please complete all password fields.");
        return;
    }

    if (newPassword.length < 8) {
        showToast("New password must contain at least 8 characters.");
        return;
    }

    if (newPassword !== confirmPassword) {
        showToast("New passwords do not match.");
        return;
    }

    if (newPassword === currentPassword) {
        showToast("New password must be different.");
        return;
    }

    if (button) button.disabled = true;

    try {
        const originalUserId = currentUser.id;

        const { data: loginData, error: verifyError } =
            await supabaseClient.auth.signInWithPassword({
                email: currentUser.email,
                password: currentPassword
            });

        if (verifyError) {
            showToast("Current password is incorrect.");
            return;
        }

        if (loginData.user.id !== originalUserId) {
            showToast("Account verification failed. Please log in again.");
            await supabaseClient.auth.signOut();
            return;
        }

        const { data, error } =
            await supabaseClient.auth.updateUser({
                password: newPassword
            });

        if (error) {
            console.error("Password update error:", error);
            showToast("Could not update password: " + error.message);
            return;
        }

        if (data?.user) {
            currentUser = data.user;
        }

        form.reset();

        showToast("Password updated successfully.");

    } catch (error) {
        console.error("Password update error:", error);
        showToast("Could not update password.");

    } finally {
        if (button) button.disabled = false;
    }
}

/* SETTINGS */

function saveSettings() {
    return saveStorage(SETTINGS_KEY, settings);
}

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
        currencyPosition: data.currency_position || defaultSettings.currencyPosition,
        announcement: data.announcement || "",
        heroEyebrow: data.hero_eyebrow || "",
        heroTitle: data.hero_title || "",
        heroDescription: data.hero_description || "",
        heroImage: data.hero_image || "",
        aboutTitle: data.about_title || "",
        aboutImage: data.about_image || "",
        aboutDescription: data.about_description || "",
        footerDescription: data.footer_description || "",
        instagram: data.instagram || "",
        facebook: data.facebook || "",
        tiktok: data.tiktok || "",
        youtube: data.youtube || "",
        loyaltyEnabled: data.loyalty_enabled === true,
       
        deliveryEnabled: data.delivery_enabled !== false,
        dineInEnabled: data.dine_in_enabled === true,
        takeawayEnabled: data.takeaway_enabled === true,
       
        loyaltyPointsPerOrder: data.loyalty_points_per_order ?? 1,
        loyaltyRewardPoints: data.loyalty_reward_points ?? 10,
        loyaltyRewardDiscount: data.loyalty_reward_discount ?? 10,
        loyaltyRewardsEnabled: data.loyalty_rewards_enabled !== false
    };

    saveSettings();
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
   QR CODE FOR ORDERS
========================================= */

/* LOAD QR LIBRARY */

function loadAdminQRCodeLibrary() {
    if (window.QRCode) {
        return Promise.resolve(true);
    }

    if (qrLibraryPromise) {
        return qrLibraryPromise;
    }

    qrLibraryPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        script.async = true;

        script.onload = () => {
            if (window.QRCode) {
                resolve(true);
            } else {
                qrLibraryPromise = null;
                reject(new Error("QR Code library could not initialize."));
            }
        };

        script.onerror = () => {
            qrLibraryPromise = null;
            reject(new Error("Could not load QR Code library."));
        };

        document.head.appendChild(script);
    });

    return qrLibraryPromise;
}

/* CREATE ORDER RECEIPT URL */

function createAdminReceiptURL(order) {
    if (!order || !order.tracking_token || !currentRestaurantSlug) {
        return "";
    }

    const url = new URL("index.html", window.location.origin);

    url.searchParams.set("restaurant", currentRestaurantSlug);
    url.searchParams.set("receipt", order.tracking_token);

    return url.href;
}


/* CREATE RESTAURANT TABLE QR URL */

function createAdminTableURL(table) {
    if (
        !table ||
        !table.qr_token ||
        !currentRestaurantSlug
    ) {
        return "";
    }

    const url = new URL("index.html", window.location.origin);

    url.searchParams.set("restaurant", currentRestaurantSlug);
    url.searchParams.set("table", table.qr_token);

    return url.href;
}


/* OPEN RESTAURANT TABLE QR */

async function openRestaurantTableQRCode(tableId) {
    const { data: table, error } = await supabaseClient
        .from("restaurant_tables")
        .select("id, table_name, qr_token, is_active")
        .eq("id", tableId)
        .eq("restaurant_id", currentRestaurantId)
        .maybeSingle();

    if (error || !table || !table.is_active) {
        console.error("Table QR loading error:", error);
        showToast("Table QR is unavailable.");
        return;
    }

    const modal = getElement("order-qr-modal");
    const container = getElement("order-qr-code");
    const title = getElement("order-qr-title");
    const label = getElement("order-qr-order-id");
    const printButton = getElement("print-order-qr");

    if (!modal || !container) {
        showToast("QR window is not available.");
        return;
    }

    const tableURL = createAdminTableURL(table);

    if (!tableURL) {
        showToast("Could not create table QR link.");
        return;
    }

    currentQRCodeOrder = null;
    currentQRCodeTable = table;

    container.innerHTML = "";

    if (title) title.textContent = "Table QR Code";
    if (label) label.textContent = table.table_name;
    if (printButton) printButton.disabled = true;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    try {
        await loadAdminQRCodeLibrary();

        new window.QRCode(container, {
            text: tableURL,
            width: 240,
            height: 240,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel.H
        });

        if (printButton) printButton.disabled = false;

        const urlLabel = getElement("order-qr-url");
        if (urlLabel) urlLabel.textContent = tableURL;

    } catch (error) {
        console.error("Table QR error:", error);
        showToast("Could not generate table QR Code.");
    }
}


/* OPEN ORDER QR MODAL */

async function openOrderQRCode(orderId) {
    const order = orders.find(item =>
        String(item.id) === String(orderId)
    );

    if (!order) {
        showToast("Order not found.");
        return;
    }

    if (!order.tracking_token) {
        showToast("QR unavailable: this order has no tracking token.");
        return;
    }

    const modal = getElement("order-qr-modal");
    const container = getElement("order-qr-code");
    const orderLabel = getElement("order-qr-order-id");
    const title = getElement("order-qr-title");
    const urlLabel = getElement("order-qr-url");
    const printButton = getElement("print-order-qr");

    if (!modal || !container) {
        showToast("QR window is not available. Check admin.html.");
        return;
    }

    const receiptURL = createAdminReceiptURL(order);

    if (!receiptURL) {
        showToast("Could not create the order receipt link.");
        return;
    }

    currentQRCodeOrder = order;
    currentQRCodeTable = null;
    container.innerHTML = "";

    if (title) {
    title.textContent = "Order QR Code";
}

if (orderLabel) {
    orderLabel.textContent = `Order #${order.id}`;
}

if (urlLabel) {
    urlLabel.textContent = receiptURL;
}

    if (printButton) {
        printButton.disabled = true;
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    try {
        await loadAdminQRCodeLibrary();

        new window.QRCode(container, {
            text: receiptURL,
            width: 240,
            height: 240,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel.H
        });

        if (printButton) {
            printButton.disabled = false;
        }

    } catch (error) {
        console.error("Order QR error:", error);

        container.innerHTML = `
            <p class="qr-error">
                Could not generate QR Code. Please try again.
            </p>
        `;

        showToast("Could not generate QR Code.");
    }
}

/* CLOSE QR MODAL */

function closeOrderQRCode() {
    const modal = getElement("order-qr-modal");

    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    currentQRCodeOrder = null;
   currentQRCodeTable = null;
}


/* PRINT ORDER OR TABLE QR */

function printOrderQRCode() {
    if (!currentQRCodeOrder && !currentQRCodeTable) {
        showToast("No QR Code selected.");
        return;
    }

    const container = getElement("order-qr-code");

    if (!container) {
        showToast("QR Code not found.");
        return;
    }

    const canvas = container.querySelector("canvas");
    const image = container.querySelector("img");

    let qrImage = "";

    if (canvas) {
        qrImage = canvas.toDataURL("image/png");
    } else if (image) {
        qrImage = image.src;
    }

    if (!qrImage) {
        showToast("QR Code is not ready for printing.");
        return;
    }

    const printWindow = window.open("", "_blank", "width=500,height=650");

    if (!printWindow) {
        showToast("Please allow pop-ups to print the QR Code.");
        return;
    }

    const isTable = Boolean(currentQRCodeTable);

    const heading = isTable
        ? "Table QR Code"
        : "Order QR Code";

    const itemLabel = isTable
        ? escapeHTML(currentQRCodeTable.table_name)
        : `Order #${escapeHTML(currentQRCodeOrder.id)}`;

    const description = isTable
        ? "Scan to view the menu and order at this table."
        : "Scan to view the order receipt.";

    const footer = isTable
        ? "Dine-in Ordering"
        : "Order Confirmed";

    const restaurantName = escapeHTML(settings.name || "RESTAURANT");

    printWindow.document.open();

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${heading}</title>
            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 35px 20px;
                    font-family: Arial, sans-serif;
                    text-align: center;
                    color: #222;
                }

                h1 {
                    font-size: 22px;
                    margin-bottom: 8px;
                }

                h2 {
                    font-size: 17px;
                    margin: 12px 0;
                }

                img {
                    display: block;
                    width: 240px;
                    height: 240px;
                    margin: 25px auto;
                }

                p {
                    font-size: 13px;
                    color: #666;
                }

                @media print {
                    body {
                        padding: 10px;
                    }
                }
            </style>
        </head>
        <body>
            <h1>${restaurantName}</h1>
            <h2>${itemLabel}</h2>
            <img src="${qrImage}" alt="${heading}">
            <p>${footer}</p>
            <p>${description}</p>

            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

/* =========================================
   ORDERS MANAGEMENT
========================================= */

function getOrderDateKey(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Casablanca",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);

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
/* RENDER ORDERS TABLE */

function renderOrdersTable(targetId, orderList, allItems) {
    const tbody = getElement(targetId);

    if (!tbody) return;

    if (orderList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" class="empty-table">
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

        const hasQR = Boolean(order.tracking_token);

        return `
            <tr>
                <td>${dateTime.date}</td>

                <td>${dateTime.time}</td>

                <td>${escapeHTML(order.customer_name || "-")}</td>

                <td>${escapeHTML(order.customer_phone || "-")}</td>

                <td>${itemsHTML}</td>

                <td>${formatPrice(order.total)}</td>

                <td>
                    <select
                        class="order-status-select status-${escapeHTML((order.status || "New").toLowerCase())}"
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
                        class="order-whatsapp-btn"
                        href="https://wa.me/${String(order.customer_phone || "").replace(/\D/g, "")}"
                        target="_blank"
                        rel="noopener noreferrer"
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

                <td>
                    ${
                        hasQR
                            ? `
                                <button
                                    type="button"
                                    class="order-qr-btn"
                                    data-order-qr="${escapeHTML(order.id)}"
                                >
                                    View / Print QR
                                </button>
                            `
                            : `<span class="qr-unavailable">Unavailable</span>`
                    }
                </td>

                <td>
                    <button
                        type="button"
                        data-delete-order="${escapeHTML(order.id)}"
                        style="background:#dc2626;color:white;border:0;padding:8px 12px;border-radius:6px;cursor:pointer;font-weight:bold;"
                    >
                        DELETE
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

/* RENDER ARCHIVE TABLE */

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

/* LOAD ORDERS */

async function loadOrdersFromSupabase() {
    const tbody = getElement("orders-table-body");

    if (!tbody || !currentRestaurantId) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="11">Loading orders...</td>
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
                <td colspan="11">Could not load orders.</td>
            </tr>
        `;
        return;
    }

    orders = data || [];

    if (orders.length === 0) {
        orderItems = [];

        tbody.innerHTML = `
            <tr>
                <td colspan="11" class="empty-table">
                    No orders yet.
                </td>
            </tr>
        `;

        renderArchiveTable([], []);
        return;
    }

    const orderIds = orders.map(order => order.id);

    const { data: items, error: itemsError } = await supabaseClient
        .from("order_items")
        .select("*")
        .in("order_id", orderIds);

    if (itemsError) {
        console.error("Order items loading error:", itemsError);
        showToast("Could not load order products.");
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
}

/* LOAD PRODUCT REVIEWS */

async function loadProductReviewsFromSupabase() {
    const tbody = getElement("reviews-table-body");

    if (!tbody || !currentRestaurantId) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="7">Loading reviews...</td>
        </tr>
    `;

    const { data, error } = await supabaseClient
        .from("product_reviews")
        .select(`
            id,
            product_id,
            customer_name,
            rating,
            review_text,
            is_approved,
            created_at,
            products(name)
        `)
        .eq("restaurant_id", currentRestaurantId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Product reviews loading error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="7">Could not load reviews.</td>
            </tr>
        `;
        return;
    }

    if (!data || data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">No reviews yet.</td>
            </tr>
        `;
        return;
    }

    const safe = value => String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]
    );

    tbody.innerHTML = data.map(review => {
        const productName = review.products?.name || "Unknown product";

        const date = review.created_at
            ? new Date(review.created_at).toLocaleDateString()
            : "";

        const status = review.is_approved
            ? "Approved"
            : "Pending";

        const action = `
            ${
                review.is_approved
                    ? "Approved"
                    : `<button type="button" data-review-approve="${safe(review.id)}">Approve</button>`
            }
            <button type="button" data-review-delete="${safe(review.id)}">
                Delete
            </button>
        `;

        return `
            <tr>
                <td>${safe(date)}</td>
                <td>${safe(productName)}</td>
                <td>${safe(review.customer_name)}</td>
                <td>${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}</td>
                <td>${safe(review.review_text)}</td>
                <td>${safe(status)}</td>
                <td>${action}</td>
            </tr>
        `;
    }).join("");
}
/* LOYALTY CUSTOMERS */

async function loadLoyaltyCustomersFromSupabase() {
    const tbody = getElement("loyalty-customers-table-body");

    if (!tbody || !currentRestaurantId) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="6">Loading loyalty customers...</td>
        </tr>
    `;

    const { data, error } = await supabaseClient
        .from("loyalty_accounts")
        .select(`
            id,
            customer_name,
            customer_phone,
            points_balance,
            lifetime_points,
            pin_hash,
            created_at
        `)
        .eq("restaurant_id", currentRestaurantId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Loyalty customers loading error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="6">Could not load loyalty customers.</td>
            </tr>
        `;
        return;
    }

    if (!data || data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">No loyalty customers yet.</td>
            </tr>
        `;
        return;
    }

    const safe = value => String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );

    tbody.innerHTML = data.map(customer => {
        const pinStatus = customer.pin_hash
            ? "PIN Set"
            : "No PIN";

        const buttonText = customer.pin_hash
            ? "Change PIN"
            : "Set PIN";

        return `
            <tr>
                <td>${safe(customer.customer_name)}</td>
                <td>${safe(customer.customer_phone)}</td>
                <td>${Number(customer.points_balance) || 0}</td>
                <td>${Number(customer.lifetime_points) || 0}</td>
                <td>${pinStatus}</td>
                <td>
                    <button
                        type="button"
                        data-loyalty-set-pin="${safe(customer.id)}"
                    >
                        ${buttonText}
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}


/* LOAD RESTAURANT TABLES */

async function loadTablesFromSupabase() {
    const tbody = getElement("tables-table-body");

    if (!tbody || !currentRestaurantId) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="4">Loading tables...</td>
        </tr>
    `;

    const { data, error } = await supabaseClient
        .from("restaurant_tables")
        .select("id, table_name, qr_token, is_active, created_at")
        .eq("restaurant_id", currentRestaurantId)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Tables loading error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="4">Could not load tables.</td>
            </tr>
        `;
        return;
    }

    if (!data || data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">No tables yet.</td>
            </tr>
        `;
        return;
    }

    const safe = value => String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );

    tbody.innerHTML = data.map(table => `
        <tr>
            <td>${safe(table.table_name)}</td>

            <td>
                ${table.is_active ? "Active" : "Inactive"}
            </td>

            <td>
                <button
                    type="button"
                    data-table-qr="${safe(table.id)}"
                    ${!table.is_active ? "disabled" : ""}
                >
                    View / Print QR
                </button>
            </td>

            <td>
                <button
                    type="button"
                    data-table-toggle="${safe(table.id)}"
                    data-table-active="${table.is_active ? "true" : "false"}"
                >
                    ${table.is_active ? "Deactivate" : "Activate"}
                </button>

                <button
                    type="button"
                    data-table-delete="${safe(table.id)}"
                >
                    DELETE
                </button>
            </td>
        </tr>
    `).join("");
}

/* ADD RESTAURANT TABLE */

async function handleAddTable(event) {
    event.preventDefault();

    const input = getElement("new-table-name");
    const form = getElement("add-table-form");

    if (!input || !currentRestaurantId) {
        showToast("Could not add table.");
        return;
    }

    const tableName = input.value.trim();

    if (!tableName) {
        showToast("Please enter a table name.");
        return;
    }

    const button = form?.querySelector('button[type="submit"]');

    if (button) button.disabled = true;

    try {
        const { error } = await supabaseClient
            .from("restaurant_tables")
            .insert({
                restaurant_id: currentRestaurantId,
                table_name: tableName
            });

        if (error) {
            console.error("Add table error:", error);

            if (error.code === "23505") {
                showToast("This table name already exists.");
            } else {
                showToast("Could not add table.");
            }

            return;
        }

        input.value = "";

        await loadTablesFromSupabase();

        showToast("Table added successfully.");

    } catch (error) {
        console.error("Add table error:", error);
        showToast("Could not add table.");

    } finally {
        if (button) button.disabled = false;
    }
}

/* DELETE RESTAURANT TABLE */

async function deleteRestaurantTable(tableId) {
    if (!tableId || !currentRestaurantId) return;

    const confirmed = window.confirm(
        "Are you sure you want to delete this table?"
    );

    if (!confirmed) return;

    const { error } = await supabaseClient
        .from("restaurant_tables")
        .delete()
        .eq("id", tableId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Delete table error:", error);
        showToast("Could not delete table.");
        return;
    }

    await loadTablesFromSupabase();

    showToast("Table deleted successfully.");
}

/* ACTIVATE / DEACTIVATE RESTAURANT TABLE */

async function toggleRestaurantTable(tableId, currentlyActive) {
    if (!tableId || !currentRestaurantId) return;

    const { error } = await supabaseClient
        .from("restaurant_tables")
        .update({
            is_active: !currentlyActive
        })
        .eq("id", tableId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Toggle table error:", error);
        showToast("Could not update table status.");
        return;
    }

    await loadTablesFromSupabase();

    showToast(
        currentlyActive
            ? "Table deactivated."
            : "Table activated."
    );
}


/* SET LOYALTY CUSTOMER PIN */

async function setLoyaltyCustomerPin(accountId) {
    const pin = prompt("Enter a new 6-digit customer PIN:");

    if (pin === null) return;

    if (!/^\d{6}$/.test(pin)) {
        showToast("PIN must contain exactly 6 digits.");
        return;
    }

    const confirmation = prompt("Confirm the 6-digit PIN:");

    if (confirmation === null) return;

    if (pin !== confirmation) {
        showToast("PIN confirmation does not match.");
        return;
    }

    const { data, error } = await supabaseClient.rpc(
        "admin_set_loyalty_pin",
        {
            p_account_id: accountId,
            p_pin: pin
        }
    );

    if (error) {
        console.error("Set loyalty PIN error:", error);
        showToast("Could not set customer PIN.");
        return;
    }

    if (!data || data.success !== true) {
        showToast(data?.message || "Could not set customer PIN.");
        return;
    }

    showToast("Customer PIN saved successfully.");

    await loadLoyaltyCustomersFromSupabase();
}

/* APPROVE PRODUCT REVIEW */

async function approveProductReview(reviewId) {
    if (!reviewId || !currentRestaurantId) return;

    const { error } = await supabaseClient
        .from("product_reviews")
        .update({ is_approved: true })
        .eq("id", reviewId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Review approval error:", error);
        showToast("Could not approve review.");
        return;
    }

    showToast("Review approved successfully.");
    await loadProductReviewsFromSupabase();
}

/* DELETE PRODUCT REVIEW */

async function deleteProductReview(reviewId) {
    if (!reviewId || !currentRestaurantId) return;

    const confirmed = confirm("Are you sure you want to delete this review?");

    if (!confirmed) return;

    const { error } = await supabaseClient
        .from("product_reviews")
        .delete()
        .eq("id", reviewId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Review deletion error:", error);
        showToast("Could not delete review.");
        return;
    }

    showToast("Review deleted successfully.");
    await loadProductReviewsFromSupabase();
}

/* UPDATE ORDER STATUS */

async function updateOrderStatus(orderId, newStatus) {
    const allowedStatuses = [
        "New",
        "Preparing",
        "Ready",
        "Delivered",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        showToast("Invalid order status");
        return;
    }

    const order = orders.find(item =>
        String(item.id) === String(orderId)
    );

    if (!order || !currentRestaurantId) {
        showToast("Order not found");
        return;
    }

    const { error } = await supabaseClient
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId)
        .eq("restaurant_id", currentRestaurantId);

    if (error) {
        console.error("Order status update error:", error);
        showToast("Could not update order status");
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
    const order = orders.find(item =>
        String(item.id) === String(orderId)
    );

    if (!order) {
        showToast("Order not found");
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

        ${
            items.length
                ? items.map(item => `
                    <p>
                        ${escapeHTML(item.product_name)}
                        × ${Number(item.quantity) || 0}
                        — ${formatPrice(Number(item.unit_price) * Number(item.quantity))}
                    </p>
                `).join("")
                : "<p>No products found.</p>"
        }

        <hr>

        <h3>Total: ${formatPrice(order.total)}</h3>

        <p><strong>Notes:</strong> ${escapeHTML(order.notes || "No notes")}</p>
    `;

    modal.classList.add("active");
}

/* =========================================
   WALK-IN ORDER
========================================= */

function openWalkInOrder() {
    if (!products.length) {
        showToast("No products available.");
        return;
    }

    const modal = document.createElement("div");
    modal.id = "walkin-order-modal";

    modal.style.cssText = `
        position:fixed;
        inset:0;
        z-index:99999;
        background:rgba(0,0,0,.7);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:15px;
        overflow-y:auto;
    `;

    modal.innerHTML = `
        <div style="
            background:white;
            color:#222;
            width:100%;
            max-width:550px;
            max-height:90vh;
            overflow-y:auto;
            padding:24px;
            border-radius:14px;
        ">
            <h2>Walk-in Order</h2>

            <label>Customer name</label>
            <input id="walkin-name" type="text" placeholder="Customer name">

            <label>Customer phone</label>
            <input id="walkin-phone" type="tel" placeholder="Phone number">

            <label>Customer address</label>
            <input id="walkin-address" type="text" placeholder="Address">

            <hr>

            <h3>Products</h3>

            <div id="walkin-products">
                ${
                    products.filter(p => p.available).map(product => `
                        <div style="
                            display:flex;
                            align-items:center;
                            justify-content:space-between;
                            gap:10px;
                            padding:9px 0;
                            border-bottom:1px solid #eee;
                        ">
                            <span>
                                ${escapeHTML(product.name)}
                                <br>
                                <small>${formatPrice(product.price)}</small>
                            </span>

                            <input
                                type="number"
                                min="0"
                                step="1"
                                value="0"
                                data-walkin-product="${escapeHTML(product.id)}"
                                style="width:75px;padding:8px;"
                            >
                        </div>
                    `).join("")
                }
            </div>

            <label>Order notes</label>
            <textarea id="walkin-notes"
                placeholder="Optional notes"
                style="width:100%;min-height:65px;"></textarea>

            <h3 id="walkin-total">Total: ${formatPrice(0)}</h3>

            <button id="walkin-submit"
                type="button"
                style="padding:12px 18px;background:#30251f;color:white;border:0;border-radius:7px;">
                Create Order
            </button>

            <button id="walkin-close"
                type="button"
                style="padding:12px 18px;margin-left:8px;">
                Cancel
            </button>
        </div>
    `;

    document.body.appendChild(modal);

    const quantityInputs = modal.querySelectorAll("[data-walkin-product]");

    function calculateTotal() {
        let total = 0;

        quantityInputs.forEach(input => {
            const product = products.find(p =>
                String(p.id) === input.dataset.walkinProduct
            );

            const quantity = Math.max(0, Math.floor(Number(input.value) || 0));

            if (product) total += product.price * quantity;
        });

        const totalElement = getElement("walkin-total");

        if (totalElement) {
            totalElement.textContent =
                `Total: ${formatPrice(total)}`;
        }

        return total;
    }

    quantityInputs.forEach(input => {
        input.addEventListener("input", calculateTotal);
    });

    getElement("walkin-close").addEventListener("click", () => {
        modal.remove();
    });

    getElement("walkin-submit").addEventListener("click", async () => {
        await createWalkInOrder(modal);
    });
}

/* CREATE WALK-IN ORDER */

async function createWalkInOrder(modal) {
    const name = getElement("walkin-name")?.value.trim() || "";
    const phone = getElement("walkin-phone")?.value.trim() || "";
    const address = getElement("walkin-address")?.value.trim() || "";
    const notes = getElement("walkin-notes")?.value.trim() || "";

    const selectedItems = [];

    modal.querySelectorAll("[data-walkin-product]").forEach(input => {
        const quantity = Math.max(0, Math.floor(Number(input.value) || 0));

        if (quantity <= 0) return;

        const product = products.find(p =>
            String(p.id) === input.dataset.walkinProduct
        );

        if (!product || !product.available) return;

        selectedItems.push({
            product_name: product.name,
            quantity,
            unit_price: product.price
        });
    });

    if (!name || !phone) {
        showToast("Enter customer name and phone.");
        return;
    }

    if (!selectedItems.length) {
        showToast("Select at least one product.");
        return;
    }

    if (!currentRestaurantId) {
        showToast("Restaurant account not found.");
        return;
    }

    const total = selectedItems.reduce((sum, item) =>
        sum + item.quantity * item.unit_price, 0
    );

    const submitButton = getElement("walkin-submit");

    if (!submitButton || submitButton.disabled) return;

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {
        const { data: order, error: orderError } = await supabaseClient
            .from("orders")
            .insert({
                restaurant_id: currentRestaurantId,
                customer_name: name,
                customer_phone: phone,
                customer_address: address,
                total,
                status: "New",
                notes
            })
            .select()
            .single();

        if (orderError) throw orderError;

        const itemsToInsert = selectedItems.map(item => ({
            order_id: order.id,
            product_name: item.product_name,
            quantity: item.quantity,
            unit_price: item.unit_price
        }));

        const { error: itemsError } = await supabaseClient
            .from("order_items")
            .insert(itemsToInsert);

        if (itemsError) {
            console.error("Walk-in items error:", itemsError);

            modal.remove();

            await loadOrdersFromSupabase();

            showToast(
                "Order was created, but its products could not be saved. Please check the order."
            );

            return;
        }

        modal.remove();

        await loadOrdersFromSupabase();

        showToast("Walk-in order created successfully.");

    } catch (error) {
        console.error("Walk-in order error:", error);

        showToast("Could not create order: " + error.message);

    } finally {
        if (submitButton.isConnected) {
            submitButton.disabled = false;
            submitButton.textContent = "Create Order";
        }
    }
}
/* INITIALIZATION */


async function initializeAdmin() {
    await loadLocalSettings();

    applySettingsToForm();
    updateSidebarName();
    updateStoreLink();
    loadAccountSettings();

    const loaded = await loadProductsFromSupabase();

    if (!loaded) return;

    await loadOrdersFromSupabase();
    await loadProductReviewsFromSupabase();
    await loadLoyaltyCustomersFromSupabase();
    await loadTablesFromSupabase();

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

/* CLOSE PRODUCT MODAL */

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
        "setting-footer-description": settings.footerDescription,
        "setting-instagram": settings.instagram,
        "setting-facebook": settings.facebook,
        "setting-tiktok": settings.tiktok,
        "setting-youtube": settings.youtube
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = getElement(id);

        if (element) {
            element.value = value ?? "";
        }
    });

    /* ORDER METHODS */

    const deliveryInput = getElement("setting-delivery-enabled");
    const dineInInput = getElement("setting-dine-in-enabled");
    const takeawayInput = getElement("setting-takeaway-enabled");

    if (deliveryInput) {
        deliveryInput.value =
            settings.deliveryEnabled === false ? "false" : "true";
    }

    if (dineInInput) {
        dineInInput.value =
            settings.dineInEnabled === true ? "true" : "false";
    }

    if (takeawayInput) {
        takeawayInput.value =
            settings.takeawayEnabled === true ? "true" : "false";
    }

    /* LOYALTY SETTINGS */

    const loyaltyInput = getElement("setting-loyalty-enabled");

    if (loyaltyInput) {
        loyaltyInput.value =
            settings.loyaltyEnabled ? "true" : "false";
    }

    const pointsPerOrderInput =
        getElement("setting-loyalty-points-per-order");

    const rewardPointsInput =
        getElement("setting-loyalty-reward-points");

    const rewardDiscountInput =
        getElement("setting-loyalty-reward-discount");

    const rewardsEnabledInput =
        getElement("setting-loyalty-rewards-enabled");

    if (pointsPerOrderInput) {
        pointsPerOrderInput.value =
            settings.loyaltyPointsPerOrder ?? 1;
    }

    if (rewardPointsInput) {
        rewardPointsInput.value =
            settings.loyaltyRewardPoints ?? 10;
    }

    if (rewardDiscountInput) {
        rewardDiscountInput.value =
            settings.loyaltyRewardDiscount ?? 10;
    }

    if (rewardsEnabledInput) {
        rewardsEnabledInput.value =
            settings.loyaltyRewardsEnabled === false
                ? "false"
                : "true";
    }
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
        footerDescription: "setting-footer-description",
        instagram: "setting-instagram",
        facebook: "setting-facebook",
        tiktok: "setting-tiktok",
        youtube: "setting-youtube"
    };

    const updatedSettings = { ...settings };

    Object.entries(fields).forEach(([key, id]) => {
        const element = getElement(id);

        if (element) {
            updatedSettings[key] = element.value.trim();
        }
    });

    /* ORDER METHODS */

    const deliveryInput = getElement("setting-delivery-enabled");
    const dineInInput = getElement("setting-dine-in-enabled");
    const takeawayInput = getElement("setting-takeaway-enabled");

    if (!deliveryInput || !dineInInput || !takeawayInput) {
        showToast("Order methods settings are missing.");
        return;
    }

    updatedSettings.deliveryEnabled = deliveryInput.value === "true";
    updatedSettings.dineInEnabled = dineInInput.value === "true";
    updatedSettings.takeawayEnabled = takeawayInput.value === "true";

    /* LOYALTY SETTINGS */

    const loyaltyInput = getElement("setting-loyalty-enabled");

    updatedSettings.loyaltyEnabled =
        loyaltyInput ? loyaltyInput.value === "true" : false;

    const pointsPerOrderInput = getElement("setting-loyalty-points-per-order");
    const rewardPointsInput = getElement("setting-loyalty-reward-points");
    const rewardDiscountInput = getElement("setting-loyalty-reward-discount");
    const rewardsEnabledInput = getElement("setting-loyalty-rewards-enabled");

    const pointsPerOrder = Number(pointsPerOrderInput?.value);
    const rewardPoints = Number(rewardPointsInput?.value);
    const rewardDiscount = Number(rewardDiscountInput?.value);

    if (
        !Number.isInteger(pointsPerOrder) ||
        pointsPerOrder < 0 ||
        !Number.isInteger(rewardPoints) ||
        rewardPoints < 1 ||
        !Number.isFinite(rewardDiscount) ||
        rewardDiscount < 0
    ) {
        showToast("Please enter valid Loyalty settings.");
        return;
    }

    updatedSettings.loyaltyPointsPerOrder = pointsPerOrder;
    updatedSettings.loyaltyRewardPoints = rewardPoints;
    updatedSettings.loyaltyRewardDiscount = rewardDiscount;

    updatedSettings.loyaltyRewardsEnabled =
        rewardsEnabledInput
            ? rewardsEnabledInput.value === "true"
            : true;

    /* STORE SLUG */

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

    /* DATABASE SETTINGS */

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
        instagram: updatedSettings.instagram,
        facebook: updatedSettings.facebook,
        tiktok: updatedSettings.tiktok,
        youtube: updatedSettings.youtube,

        loyalty_enabled: updatedSettings.loyaltyEnabled,
        loyalty_points_per_order: updatedSettings.loyaltyPointsPerOrder,
        loyalty_reward_points: updatedSettings.loyaltyRewardPoints,
        loyalty_reward_discount: updatedSettings.loyaltyRewardDiscount,
        loyalty_rewards_enabled: updatedSettings.loyaltyRewardsEnabled,

        delivery_enabled: updatedSettings.deliveryEnabled,
        dine_in_enabled: updatedSettings.dineInEnabled,
        takeaway_enabled: updatedSettings.takeawayEnabled,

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
        reviews: "Product Reviews",
        loyalty: "Loyalty Customers",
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

    /* WALK-IN ORDER BUTTON */

    const ordersSection = getElement("orders-section");

    if (ordersSection && !getElement("admin-walkin-order-button")) {
        const walkInButton = document.createElement("button");

        walkInButton.id = "admin-walkin-order-button";
        walkInButton.type = "button";
        walkInButton.textContent = "+ Walk-in Order";

        walkInButton.style.cssText = `
            background:#30251f;
            color:white;
            border:0;
            padding:12px 20px;
            border-radius:8px;
            cursor:pointer;
            font-weight:bold;
            margin:15px 0;
        `;

        walkInButton.addEventListener("click", openWalkInOrder);

        ordersSection.prepend(walkInButton);
    }

    /* ORDER STATUS */

    getElement("orders-table-body")?.addEventListener("change", event => {
        const select = event.target.closest("[data-order-status]");

        if (select) {
            select.className =
                `order-status-select status-${select.value.toLowerCase()}`;

            updateOrderStatus(
                select.dataset.orderStatus,
                select.value
            );
        }
    });

    /* ORDER ACTIONS */

    getElement("orders-table-body")?.addEventListener("click", event => {
        const detailsButton = event.target.closest("[data-order-details]");
        const deleteButton = event.target.closest("[data-delete-order]");
        const qrButton = event.target.closest("[data-order-qr]");

        if (detailsButton) {
            showOrderDetails(detailsButton.dataset.orderDetails);
            return;
        }

        if (deleteButton) {
            deleteOrder(deleteButton.dataset.deleteOrder);
            return;
        }

        if (qrButton) {
            openOrderQRCode(qrButton.dataset.orderQr);
        }
    });
   /* PRODUCT REVIEW APPROVAL */

getElement("reviews-table-body")?.addEventListener("click", event => {
    const approveButton = event.target.closest("[data-review-approve]");

    if (approveButton) {
        approveProductReview(approveButton.dataset.reviewApprove);
        return;
    }

    const deleteButton = event.target.closest("[data-review-delete]");

    if (deleteButton) {
        deleteProductReview(deleteButton.dataset.reviewDelete);
    }
});
   /* LOYALTY CUSTOMER PIN ACTION */

getElement("loyalty-customers-table-body")?.addEventListener(
    "click",
    event => {
        const pinButton = event.target.closest("[data-loyalty-set-pin]");

        if (!pinButton) return;

        setLoyaltyCustomerPin(
            pinButton.dataset.loyaltySetPin
        );
    }
);
    /* ORDER DETAILS CLOSE */

    getElement("close-order-details")?.addEventListener("click", () => {
        getElement("order-details-modal")?.classList.remove("active");
    });

    /* ORDER QR ACTIONS */

    getElement("close-order-qr")?.addEventListener(
        "click",
        closeOrderQRCode
    );

    getElement("print-order-qr")?.addEventListener(
        "click",
        printOrderQRCode
    );

    getElement("order-qr-modal")?.addEventListener("click", event => {
        if (event.target.id === "order-qr-modal") {
            closeOrderQRCode();
        }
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
/* TABLE FORM */

getElement("add-table-form")?.addEventListener(
    "submit",
    handleAddTable
);

/* TABLE ACTIONS */

getElement("tables-table-body")?.addEventListener(
    "click",
    event => {
        const deleteButton = event.target.closest("[data-table-delete]");
        const toggleButton = event.target.closest("[data-table-toggle]");
        const qrButton = event.target.closest("[data-table-qr]");

        if (deleteButton) {
            deleteRestaurantTable(deleteButton.dataset.tableDelete);
            return;
        }

        if (toggleButton) {
            toggleRestaurantTable(
                toggleButton.dataset.tableToggle,
                toggleButton.dataset.tableActive === "true"
            );
            return;
        }

        if (qrButton) {
            openRestaurantTableQRCode(qrButton.dataset.tableQr);
        }
    }
);
    /* ACCOUNT SETTINGS FORMS */

    getElement("change-email-form")?.addEventListener(
        "submit",
        handleChangeEmail
    );

    getElement("change-password-form")?.addEventListener(
        "submit",
        handleChangePassword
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

    /* CLOSE PRODUCT MODAL */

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

    /* ESCAPE KEY */

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeProductModal();
            closeOrderQRCode();
            closeSidebar();

            getElement("order-details-modal")?.classList.remove("active");
        }
    });
}

/* =========================================
   SUPABASE AUTHENTICATION
========================================= */

async function startAdmin() {
   alert("ADMIN JAVASCRIPT IS WORKING");
    const loginScreen = getElement("login-screen");
    const loginError = getElement("login-error");
    const loginForm = getElement("login-form");
    const recoveryScreen = getElement("password-recovery-screen");
    const recoveryForm = getElement("password-recovery-form");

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

    let isPasswordRecovery = false;

    function showRecoveryScreen() {
        isPasswordRecovery = true;

        if (loginScreen) {
            loginScreen.style.display = "none";
        }

        if (recoveryScreen) {
            recoveryScreen.style.display = "flex";
        }
    }

    // Detect password recovery link
    const hashParams = new URLSearchParams(
        window.location.hash.substring(1)
    );

    const queryParams = new URLSearchParams(
        window.location.search
    );

    const isRecoveryLink =
        hashParams.get("type") === "recovery" ||
        queryParams.get("type") === "recovery";

    const isAuthCallback =
        isRecoveryLink ||
        hashParams.has("access_token") ||
        queryParams.has("code");

    if (isRecoveryLink) {
        showRecoveryScreen();
    }

    // Listen for Supabase password recovery
    supabaseClient.auth.onAuthStateChange(
        async (event, session) => {
            if (event === "PASSWORD_RECOVERY") {
                showRecoveryScreen();
            }
        }
    );

    async function openDashboard(user) {
        if (isPasswordRecovery) return;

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

    // Check existing session
    const { data: sessionData, error: sessionError } =
        await supabaseClient.auth.getSession();

    if (sessionError) {
        if (loginError) {
            loginError.textContent = sessionError.message;
        }
        return;
    }

    if (sessionData.session && !isAuthCallback) {
        await openDashboard(sessionData.session.user);
    } else if (!isRecoveryLink && loginScreen) {
        loginScreen.style.display = "flex";
    }

    // LOGIN
    if (loginForm) {
        loginForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const email = getElement("login-email").value.trim();
            const password = getElement("login-password").value;

            const button =
                loginForm.querySelector("button[type='submit']");

            if (loginError) {
                loginError.textContent = "";
                loginError.style.color = "red";
            }

            if (button) button.disabled = true;

            try {
                const { data, error } =
                    await supabaseClient.auth.signInWithPassword({
                        email,
                        password
                    });

                if (error) throw error;

                await openDashboard(data.user);

            } catch (error) {
                console.error("Login error:", error);

                if (loginError) {
                    loginError.textContent = error.message;
                }

            } finally {
                if (button) button.disabled = false;
            }
        });
    }

    // FORGOT PASSWORD
    const forgotPasswordButton =
        getElement("forgot-password-link");

    if (forgotPasswordButton) {
        forgotPasswordButton.addEventListener("click", async function() {
            const email = getElement("login-email")?.value.trim();

            if (!email) {
                if (loginError) {
                    loginError.style.color = "red";
                    loginError.textContent =
                        "Please enter your email first.";
                }
                return;
            }

            forgotPasswordButton.disabled = true;

            if (loginError) {
                loginError.textContent = "";
                loginError.style.color = "red";
            }

            try {
                const { error } =
                    await supabaseClient.auth.resetPasswordForEmail(
                        email,
                        {
                            redirectTo:
                                window.location.origin + "/admin.html"
                        }
                    );

                if (error) throw error;

                if (loginError) {
                    loginError.style.color = "green";
                    loginError.textContent =
                        "Password reset email sent. Check your Gmail inbox.";
                }

            } catch (error) {
                console.error("Password reset error:", error);

                if (loginError) {
                    loginError.textContent = error.message;
                }

            } finally {
                forgotPasswordButton.disabled = false;
            }
        });
    }

    // PASSWORD RECOVERY FORM
    if (recoveryForm) {
        recoveryForm.addEventListener("submit", async function(event) {
            event.preventDefault();

            const newPassword =
                getElement("recovery-new-password").value;

            const confirmPassword =
                getElement("recovery-confirm-password").value;

            const recoveryError =
                getElement("recovery-error");

            if (recoveryError) {
                recoveryError.textContent = "";
                recoveryError.style.color = "red";
            }

            if (newPassword.length < 8) {
                if (recoveryError) {
                    recoveryError.textContent =
                        "Password must contain at least 8 characters.";
                }
                return;
            }

            if (newPassword !== confirmPassword) {
                if (recoveryError) {
                    recoveryError.textContent =
                        "Passwords do not match.";
                }
                return;
            }

            const button =
                recoveryForm.querySelector("button[type='submit']");

            if (button) button.disabled = true;

            try {
                const { error } =
                    await supabaseClient.auth.updateUser({
                        password: newPassword
                    });

                if (error) throw error;

                await supabaseClient.auth.signOut();

                isPasswordRecovery = false;

                if (recoveryError) {
                    recoveryError.style.color = "green";
                    recoveryError.textContent =
                        "Password updated successfully. You can now log in.";
                }

                recoveryForm.reset();

                if (recoveryScreen) {
                    recoveryScreen.style.display = "none";
                }

                if (loginScreen) {
                    loginScreen.style.display = "flex";
                }

            } catch (error) {
                console.error("Password update error:", error);

                if (recoveryError) {
                    recoveryError.style.color = "red";
                    recoveryError.textContent = error.message;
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

document.getElementById("logout-button")?.addEventListener("click", async event => {
    event.preventDefault();

    const logoutButton = event.currentTarget;

    logoutButton.disabled = true;

    try {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            throw error;
        }

        window.location.reload();

    } catch (error) {
        console.error("Logout error:", error);

        const loginError = getElement("login-error");

        if (loginError) {
            loginError.textContent = "Logout failed. Please try again.";
        }

        logoutButton.disabled = false;
    }
});
