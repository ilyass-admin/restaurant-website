"use strict";

/* =========================================
   RESTAURANT WEBSITE
   MULTI-RESTAURANT STOREFRONT
   STORE QR + ORDER QR + PRIVATE RECEIPT
========================================= */

/* MULTI-RESTAURANT */

const STORE_SLUG = (
    new URLSearchParams(window.location.search).get("restaurant") || ""
).trim().toLowerCase();

const RECEIPT_TOKEN = (
    new URLSearchParams(window.location.search).get("receipt") || ""
).trim();

let currentRestaurantId = null;
let currentRestaurantSlug = STORE_SLUG;

console.log("STORE DEBUG:", {
    url: window.location.href,
    slug: STORE_SLUG,
    receiptMode: Boolean(RECEIPT_TOKEN)
});

/* STORAGE */

const LANGUAGE_KEY = "restaurantLanguage";
const storageSuffix = currentRestaurantSlug || "invalid";

const PRODUCTS_KEY = `restaurantProducts_${storageSuffix}`;
const CART_KEY = `restaurantCart_${storageSuffix}`;
const SETTINGS_KEY = `restaurantSettings_${storageSuffix}`;

/* DEFAULT SETTINGS */

const defaultSettings = {
    name: "MAISON",
    logo: "M",
    announcement: "Fresh food, made with love. Order today!",
    heroEyebrow: "WELCOME TO OUR RESTAURANT",
    heroTitle: "Good Food. Great Moments.",
    heroDescription:
        "Discover delicious meals prepared with fresh ingredients and served with passion.",
    heroImage:
        "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85",
    aboutTitle: "A Passion for Great Food",
    aboutDescription:
        "We believe every meal should be special. Our team prepares delicious food using carefully selected ingredients, bringing people together around the table.",
    aboutImage:
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=85",
    whatsapp: "212600000000",
    phone: "+212 600 000 000",
    address: "Your restaurant address",
    hours: "Every day: 10:00 - 23:00",
    currency: "MAD",
    currencyPosition: "after",
    footerDescription: "Good food brings people together."
};

let restaurantSettingsFromDB = null;

/* DEFAULT PRODUCTS */

const defaultProducts = [
    {
        id: "dish-1",
        name: "Grilled Chicken",
        category: "Main Dishes",
        price: 75,
        description: "Tender grilled chicken served with fresh vegetables and delicious sauce.",
        image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85",
        badge: "Popular",
        available: true
    },
    {
        id: "dish-2",
        name: "Classic Burger",
        category: "Main Dishes",
        price: 65,
        description: "Juicy beef burger with fresh lettuce, tomato and special sauce.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
        badge: "Best Seller",
        available: true
    },
    {
        id: "dish-3",
        name: "Italian Pizza",
        category: "Main Dishes",
        price: 85,
        description: "Freshly baked pizza with cheese, tomato and delicious toppings.",
        image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85",
        badge: "Popular",
        available: true
    },
    {
        id: "dish-4",
        name: "Fresh Salad",
        category: "Starters",
        price: 40,
        description: "A refreshing salad made with fresh seasonal vegetables.",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
        badge: "",
        available: true
    },
    {
        id: "dish-5",
        name: "Chocolate Dessert",
        category: "Desserts",
        price: 35,
        description: "A delicious chocolate dessert prepared with care.",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85",
        badge: "",
        available: true
    },
    {
        id: "dish-6",
        name: "Fresh Orange Juice",
        category: "Drinks",
        price: 20,
        description: "Freshly squeezed orange juice, served chilled.",
        image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85",
        badge: "",
        available: true
    }
];

/* TRANSLATIONS */

const translations = {
    en: {
        home: "Home",
        menu: "Menu",
        about: "About",
        contact: "Contact",
        cart: "Cart",
        "explore-menu": "Explore Our Menu",
        "fresh-food": "Fresh Ingredients",
        "fresh-description": "Freshness in every bite.",
        "made-with-love": "Made With Love",
        "love-description": "Prepared with care.",
        "quick-service": "Quick Service",
        "service-description": "Your satisfaction matters.",
        "our-menu": "OUR MENU",
        "menu-title": "Discover Our Dishes",
        "menu-description": "Explore our selection of freshly prepared dishes.",
        all: "All",
        "no-products": "No dishes found.",
        "our-story": "OUR STORY",
        "visit-us": "Visit Us",
        "get-in-touch": "GET IN TOUCH",
        "contact-title": "Come Visit Us",
        "contact-description": "We would love to welcome you.",
        address: "Address",
        phone: "Phone",
        "opening-hours": "Opening Hours",
        "contact-whatsapp": "Contact us on WhatsApp",
        rights: "All rights reserved.",
        "your-cart": "Your Cart",
        "empty-cart": "Your cart is empty.",
        total: "Total",
        checkout: "Continue to Order",
        "clear-cart": "Clear Cart",
        "add-to-cart": "Add to Cart",
        "complete-order": "Complete Your Order",
        "customer-details": "Enter your details to place your order.",
        "full-name": "Full Name",
        "your-phone": "Phone Number",
        "delivery-address": "Delivery Address",
        "order-notes": "Additional Notes (Optional)",
        "order-total": "Order Total",
        "place-order": "Place Order via WhatsApp",
        "whatsapp-note": "Your order details will be prepared for WhatsApp.",
        search: "Search dishes...",
        added: "Added to cart!",
        removed: "Item removed.",
        cleared: "Cart cleared.",
        required: "Please complete all required fields.",
        empty: "Your cart is empty.",
        unavailable: "This item is unavailable.",
        popular: "Popular",
        quantity: "Quantity",
        orderMessage: "Hello! I would like to place this order:",
        whatsappReady: "WhatsApp opened with your order. Please review and send it.",
        whatsappBlocked: "Please allow pop-ups to open WhatsApp.",
        whatsappInvalid: "Please configure a valid restaurant WhatsApp number.",
        mainDishes: "Main Dishes",
        starters: "Starters",
        desserts: "Desserts",
        drinks: "Drinks",
        view: "View"
    },

    fr: {
        home: "Accueil",
        menu: "Menu",
        about: "À propos",
        contact: "Contact",
        cart: "Panier",
        "explore-menu": "Découvrir notre menu",
        "fresh-food": "Ingrédients frais",
        "fresh-description": "La fraîcheur à chaque bouchée.",
        "made-with-love": "Préparé avec amour",
        "love-description": "Préparé avec soin.",
        "quick-service": "Service rapide",
        "service-description": "Votre satisfaction compte.",
        "our-menu": "NOTRE MENU",
        "menu-title": "Découvrez nos plats",
        "menu-description": "Découvrez notre sélection de plats fraîchement préparés.",
        all: "Tout",
        "no-products": "Aucun plat trouvé.",
        "our-story": "NOTRE HISTOIRE",
        "visit-us": "Nous visiter",
        "get-in-touch": "CONTACTEZ-NOUS",
        "contact-title": "Venez nous rendre visite",
        "contact-description": "Nous serions ravis de vous accueillir.",
        address: "Adresse",
        phone: "Téléphone",
        "opening-hours": "Horaires",
        "contact-whatsapp": "Contactez-nous sur WhatsApp",
        rights: "Tous droits réservés.",
        "your-cart": "Votre panier",
        "empty-cart": "Votre panier est vide.",
        total: "Total",
        checkout: "Continuer la commande",
        "clear-cart": "Vider le panier",
        "add-to-cart": "Ajouter au panier",
        "complete-order": "Finaliser votre commande",
        "customer-details": "Entrez vos coordonnées pour commander.",
        "full-name": "Nom complet",
        "your-phone": "Numéro de téléphone",
        "delivery-address": "Adresse de livraison",
        "order-notes": "Notes supplémentaires (facultatif)",
        "order-total": "Total de la commande",
        "place-order": "Commander via WhatsApp",
        "whatsapp-note": "Les détails de votre commande seront préparés pour WhatsApp.",
        search: "Rechercher un plat...",
        added: "Ajouté au panier !",
        removed: "Article supprimé.",
        cleared: "Panier vidé.",
        required: "Veuillez remplir les champs obligatoires.",
        empty: "Votre panier est vide.",
        unavailable: "Cet article est indisponible.",
        popular: "Populaire",
        quantity: "Quantité",
        orderMessage: "Bonjour ! Je souhaite passer cette commande :",
        whatsappReady: "WhatsApp est ouvert avec votre commande. Vérifiez-la et envoyez-la.",
        whatsappBlocked: "Veuillez autoriser les fenêtres pop-up pour ouvrir WhatsApp.",
        whatsappInvalid: "Veuillez configurer un numéro WhatsApp valide.",
        mainDishes: "Plats principaux",
        starters: "Entrées",
        desserts: "Desserts",
        drinks: "Boissons",
        view: "Voir"
    },

    ar: {
        home: "الرئيسية",
        menu: "القائمة",
        about: "من نحن",
        contact: "اتصل بنا",
        cart: "السلة",
        "explore-menu": "اكتشف قائمتنا",
        "fresh-food": "مكونات طازجة",
        "fresh-description": "الطزاجة في كل لقمة.",
        "made-with-love": "محضر بحب",
        "love-description": "نحضره بعناية.",
        "quick-service": "خدمة سريعة",
        "service-description": "رضاكم يهمنا.",
        "our-menu": "قائمتنا",
        "menu-title": "اكتشف أطباقنا",
        "menu-description": "اكتشف تشكيلتنا من الأطباق المحضرة طازجة.",
        all: "الكل",
        "no-products": "لم يتم العثور على أطباق.",
        "our-story": "قصتنا",
        "visit-us": "زورونا",
        "get-in-touch": "تواصل معنا",
        "contact-title": "تفضل بزيارتنا",
        "contact-description": "يسعدنا استقبالكم.",
        address: "العنوان",
        phone: "الهاتف",
        "opening-hours": "أوقات العمل",
        "contact-whatsapp": "تواصل معنا عبر واتساب",
        rights: "جميع الحقوق محفوظة.",
        "your-cart": "سلتك",
        "empty-cart": "سلتك فارغة.",
        total: "المجموع",
        checkout: "متابعة الطلب",
        "clear-cart": "إفراغ السلة",
        "add-to-cart": "أضف إلى السلة",
        "complete-order": "إتمام الطلب",
        "customer-details": "أدخل معلوماتك لإتمام الطلب.",
        "full-name": "الاسم الكامل",
        "your-phone": "رقم الهاتف",
        "delivery-address": "عنوان التوصيل",
        "order-notes": "ملاحظات إضافية (اختياري)",
        "order-total": "مجموع الطلب",
        "place-order": "اطلب عبر واتساب",
        "whatsapp-note": "سيتم تجهيز تفاصيل طلبك لإرسالها عبر واتساب.",
        search: "ابحث عن الأطباق...",
        added: "تمت الإضافة إلى السلة!",
        removed: "تم حذف المنتج.",
        cleared: "تم إفراغ السلة.",
        required: "يرجى ملء جميع المعلومات المطلوبة.",
        empty: "السلة فارغة.",
        unavailable: "هذا المنتج غير متوفر.",
        popular: "الأكثر طلباً",
        quantity: "الكمية",
        orderMessage: "السلام عليكم، أريد تقديم هذا الطلب:",
        whatsappReady: "تم فتح واتساب مع تفاصيل طلبك. راجع الطلب وأرسله.",
        whatsappBlocked: "يرجى السماح بالنوافذ المنبثقة لفتح واتساب.",
        whatsappInvalid: "يرجى إعداد رقم واتساب صحيح للمطعم.",
        mainDishes: "الأطباق الرئيسية",
        starters: "المقبلات",
        desserts: "الحلويات",
        drinks: "المشروبات",
        view: "عرض"
    }
};

/* CATEGORY TRANSLATIONS */

const categoryTranslationKeys = {
    "main dishes": "mainDishes",
    "starters": "starters",
    "desserts": "desserts",
    "drinks": "drinks"
};

/* APPLICATION STATE */

let products = [];
let cart = [];
let settings = {};
let currentLanguage = "en";
let activeCategory = "all";
let selectedProductId = null;

/* DOM HELPERS */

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

function getText(key) {
    return translations[currentLanguage]?.[key]
        || translations.en[key]
        || key;
}

function getCategoryLabel(category) {
    const key = categoryTranslationKeys[
        String(category || "").trim().toLowerCase()
    ];

    return key ? getText(key) : String(category || "");
}

/* STORAGE HELPERS */

function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);

        if (saved === null) return fallback;
        if (key === LANGUAGE_KEY) return saved;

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
        return false;
    }
}

/* LEGACY STORAGE MIGRATION */

function migrateLegacyStorage() {
    if (currentRestaurantSlug !== "maison") return;

    const migrations = [
        ["restaurantCart", CART_KEY],
        ["restaurantProducts", PRODUCTS_KEY],
        ["restaurantSettings", SETTINGS_KEY]
    ];

    migrations.forEach(([oldKey, newKey]) => {
        try {
            if (localStorage.getItem(newKey) === null) {
                const oldValue = localStorage.getItem(oldKey);

                if (oldValue !== null) {
                    localStorage.setItem(newKey, oldValue);
                }
            }
        } catch (error) {
            console.error("Storage migration error:", error);
        }
    });
}

/* LOAD RESTAURANT FROM SUPABASE */

async function loadRestaurantFromSupabase() {
    if (!currentRestaurantSlug) {
        console.error("Restaurant slug is missing.");
        return false;
    }

    if (typeof supabaseClient === "undefined") {
        console.error("Supabase client is missing.");
        return false;
    }

    try {
        const { data, error } = await supabaseClient
            .from("restaurants")
            .select("*")
            .eq("slug", currentRestaurantSlug)
            .maybeSingle();

        if (error) throw error;

        if (!data || !data.id) {
            console.error("Restaurant not found:", currentRestaurantSlug);
            return false;
        }

        if (data.is_published === false) {
            console.error("This restaurant is not published.");
            return false;
        }

        currentRestaurantId = data.id;

        let currencyPosition = String(
            data.currency_position || "after"
        ).toLowerCase();

        currencyPosition = ["before", "left"].includes(currencyPosition)
            ? "before"
            : "after";

        restaurantSettingsFromDB = {
            name: data.name || defaultSettings.name,
            logo: data.logo || defaultSettings.logo,
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            address: data.address || "",
            hours: data.hours || "",
            currency: data.currency || defaultSettings.currency,
            currencyPosition,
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

        console.log("Restaurant loaded:", currentRestaurantSlug);
        return true;

    } catch (error) {
        console.error("Restaurant loading error:", error);
        return false;
    }
}

/* INITIALIZE DATA */

function initializeData() {
    migrateLegacyStorage();

    const savedProducts = readStorage(PRODUCTS_KEY, null);
    const savedCart = readStorage(CART_KEY, []);
    const savedSettings = readStorage(SETTINGS_KEY, {});
    const savedLanguage = readStorage(LANGUAGE_KEY, "en");

    products = Array.isArray(savedProducts)
        ? savedProducts
        : defaultProducts.map(product => ({ ...product }));

    products = products.filter(product => {
        return product
            && product.id !== undefined
            && product.name !== undefined;
    });

    cart = Array.isArray(savedCart) ? savedCart : [];

    settings = {
        ...defaultSettings,
        ...(savedSettings && typeof savedSettings === "object"
            && !Array.isArray(savedSettings)
            ? savedSettings
            : {}),
        ...(restaurantSettingsFromDB || {})
    };

    if (["en", "fr", "ar"].includes(savedLanguage)) {
        currentLanguage = savedLanguage;
    }

    normalizeCart();
}

/* LOAD PRODUCTS FROM SUPABASE */

async function loadProductsFromSupabase() {
    if (!currentRestaurantId || typeof supabaseClient === "undefined") {
        console.error("Restaurant or Supabase client is missing.");
        return false;
    }

    const oldProducts = [...products];

    try {
        const { data, error } = await supabaseClient
            .from("products")
            .select(
                "id, restaurant_id, name, category, price, image, description, badge, available"
            )
            .eq("restaurant_id", currentRestaurantId)
            .order("created_at", { ascending: false });

        if (error) throw error;
        if (!Array.isArray(data)) {
            throw new Error("Invalid products response from Supabase.");
        }

        const databaseProducts = data.map(product => ({
            id: String(product.id),
            name: product.name || "",
            category: product.category || "",
            price: Number(product.price) || 0,
            image: product.image || "",
            description: product.description || "",
            badge: product.badge || "",
            available: product.available !== false
        }));

        cart = cart.map(cartItem => {
            const oldProduct = oldProducts.find(product => {
                return String(product.id) === String(cartItem.id);
            });

            if (!oldProduct) return cartItem;

            const matchingProduct = databaseProducts.find(product => {
                return String(product.name).trim().toLowerCase()
                    === String(oldProduct.name).trim().toLowerCase();
            });

            return matchingProduct
                ? { ...cartItem, id: matchingProduct.id }
                : cartItem;
        });

        cart = cart.filter(cartItem => {
            return databaseProducts.some(product => {
                return String(product.id) === String(cartItem.id);
            });
        });

        products = databaseProducts;

        saveStorage(PRODUCTS_KEY, products);
        saveStorage(CART_KEY, cart);

        renderCategories();
        renderProducts();
        renderCart();

        console.log("Products loaded from Supabase:", products.length);
        return true;

    } catch (error) {
        console.error("Supabase products loading error:", error);
        showToast("Could not load products from the database.");
        return false;
    }
}

/* CART DATA */

function normalizeCart() {
    cart = cart.filter(item => {
        return item
            && item.id !== undefined
            && Number.isFinite(Number(item.quantity))
            && Number(item.quantity) > 0;
    }).map(item => ({
        id: String(item.id),
        quantity: Math.floor(Number(item.quantity))
    }));

    saveStorage(CART_KEY, cart);
}

function saveCart() {
    saveStorage(CART_KEY, cart);
    renderCart();
}

/* PRICE */

function formatPrice(price) {
    const amount = Number(price) || 0;

    const locale = currentLanguage === "ar"
        ? "ar-MA"
        : currentLanguage === "fr"
            ? "fr-MA"
            : "en-US";

    const formatted = new Intl.NumberFormat(locale, {
        maximumFractionDigits: 2
    }).format(amount);

    const currency = String(settings.currency || "MAD");

    return settings.currencyPosition === "before"
        ? `${currency} ${formatted}`
        : `${formatted} ${currency}`;
}

/* TOAST */

let toastTimer;

function showToast(message) {
    const toast = getElement("toast-message");

    if (!toast) {
        console.warn(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* STORE SETTINGS */

function applyStoreSettings() {
    document.title = `${settings.name} | Restaurant`;

    const storeName = getElement("store-name");
    const footerName = getElement("footer-store-name");
    const copyrightName = getElement("copyright-store-name");
    const logo = getElement("store-logo");

    if (storeName) storeName.textContent = settings.name;
    if (footerName) footerName.textContent = settings.name;
    if (copyrightName) copyrightName.textContent = settings.name;

    if (logo) {
        logo.textContent = settings.logo || String(settings.name).charAt(0);
    }

    const announcement = getElement("announcement-text");
    if (announcement) announcement.textContent = settings.announcement;

    const heroEyebrow = getElement("hero-eyebrow");
    const heroTitle = getElement("hero-title");
    const heroDescription = getElement("hero-description");
    const heroImage = getElement("hero-image");

    if (heroEyebrow) heroEyebrow.textContent = settings.heroEyebrow;
    if (heroTitle) heroTitle.textContent = settings.heroTitle;
    if (heroDescription) heroDescription.textContent = settings.heroDescription;

    if (heroImage && settings.heroImage) {
        heroImage.src = settings.heroImage;
    }

    const aboutTitle = getElement("about-title");
    const aboutDescription = getElement("about-description");
    const aboutImage = getElement("about-image");

    if (aboutTitle) aboutTitle.textContent = settings.aboutTitle;
    if (aboutDescription) aboutDescription.textContent = settings.aboutDescription;

    if (aboutImage && settings.aboutImage) {
        aboutImage.src = settings.aboutImage;
    }

    const address = getElement("store-address");
    const phone = getElement("store-phone");
    const hours = getElement("store-hours");
    const whatsapp = getElement("contact-whatsapp");
    const footerDescription = getElement("footer-description");

    if (address) address.textContent = settings.address;

    if (phone) {
        phone.textContent = settings.phone;
        phone.href = `tel:${String(settings.phone).replace(/[^\d+]/g, "")}`;
    }

    if (hours) hours.textContent = settings.hours;

    if (whatsapp) {
        const number = String(settings.whatsapp).replace(/\D/g, "");
        whatsapp.href = number ? `https://wa.me/${number}` : "#";
    }

    if (footerDescription) {
        footerDescription.textContent = settings.footerDescription;
    }
}

/* LANGUAGE */

function applyLanguage() {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
        currentLanguage === "ar" ? "rtl" : "ltr";

    const selector = getElement("language-selector");
    if (selector) selector.value = currentLanguage;

    document.querySelectorAll("[data-i18n]").forEach(element => {
        element.textContent = getText(element.dataset.i18n);
    });

    const search = getElement("product-search");
    if (search) search.placeholder = getText("search");

    renderCategories();
    renderProducts();
    renderCart();
}

function changeLanguage(language) {
    if (!["en", "fr", "ar"].includes(language)) return;

    currentLanguage = language;

    try {
        localStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
        console.error("Language save error:", error);
    }

    applyLanguage();
}

/* CATEGORIES */

function getCategories() {
    const categories = products
        .filter(product => product.available !== false)
        .map(product => product.category)
        .filter(category => {
            return typeof category === "string" && category.trim();
        });

    return [...new Set(categories)];
}

function renderCategories() {
    const container = getElement("category-list");
    if (!container) return;

    const categories = getCategories();

    const allButton = `
        <button type="button"
            class="category-button ${activeCategory === "all" ? "active" : ""}"
            data-category="all">
            ${escapeHTML(getText("all"))}
        </button>
    `;

    const categoryButtons = categories.map(category => `
        <button type="button"
            class="category-button ${activeCategory === category ? "active" : ""}"
            data-category="${escapeHTML(category)}">
            ${escapeHTML(getCategoryLabel(category))}
        </button>
    `).join("");

    container.innerHTML = allButton + categoryButtons;
}

/* PRODUCTS */

function getProductById(id) {
    return products.find(product => String(product.id) === String(id));
}

function renderProducts() {
    const container = getElement("products-container");
    const emptyMessage = getElement("empty-menu");
    const searchInput = getElement("product-search");

    if (!container) return;

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const visibleProducts = products.filter(product => {
        if (product.available === false) return false;

        const matchesCategory =
            activeCategory === "all"
            || product.category === activeCategory;

        const searchableText = [
            product.name,
            product.category,
            product.description
        ].join(" ").toLowerCase();

        return matchesCategory && searchableText.includes(searchTerm);
    });

    if (visibleProducts.length === 0) {
        container.innerHTML = "";

        if (emptyMessage) {
            emptyMessage.hidden = false;
            emptyMessage.textContent = getText("no-products");
        }

        return;
    }

    if (emptyMessage) emptyMessage.hidden = true;

    container.innerHTML = visibleProducts.map(product => `
        <article class="product-card">
            <div class="product-image-wrapper">
                ${product.badge ? `
                    <span class="product-badge">
                        ${escapeHTML(
                            product.badge === "Popular"
                                ? getText("popular")
                                : product.badge
                        )}
                    </span>
                ` : ""}

                <img
                    class="product-image"
                    src="${escapeHTML(product.image || "")}"
                    alt="${escapeHTML(product.name)}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=Food';"
                >
            </div>

            <div class="product-info">
                <span class="product-category">
                    ${escapeHTML(getCategoryLabel(product.category))}
                </span>

                <h3>${escapeHTML(product.name)}</h3>

                <p class="product-description">
                    ${escapeHTML(product.description || "")}
                </p>

                <div class="product-bottom">
                    <strong class="product-price">
                        ${formatPrice(product.price)}
                    </strong>

                    <div class="product-actions">
                        <button
                            type="button"
                            class="view-product"
                            data-view-product="${escapeHTML(product.id)}">
                            ${escapeHTML(getText("view"))}
                        </button>

                        <button
                            type="button"
                            class="add-to-cart"
                            data-add-product="${escapeHTML(product.id)}">
                            ${escapeHTML(getText("add-to-cart"))}
                        </button>
                    </div>
                </div>
            </div>
        </article>
    `).join("");
}

/* ADD TO CART */

function addToCart(id) {
    const product = getProductById(id);

    if (!product || product.available === false) {
        showToast(getText("unavailable"));
        return;
    }

    const existingItem = cart.find(item => item.id === String(id));

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: String(id),
            quantity: 1
        });
    }

    saveCart();
    showToast(getText("added"));
}

/* CART ITEMS */

function getCartItems() {
    return cart.map(item => {
        const product = getProductById(item.id);

        if (!product || product.available === false) return null;

        return {
            ...product,
            quantity: item.quantity,
            subtotal: Number(product.price) * item.quantity
        };
    }).filter(Boolean);
}

function getCartTotal() {
    return getCartItems().reduce((total, item) => {
        return total + item.subtotal;
    }, 0);
}

function getCartQuantity() {
    return getCartItems().reduce((total, item) => {
        return total + item.quantity;
    }, 0);
}

/* RENDER CART */

function renderCart() {
    const container = getElement("cart-items");
    const count = getElement("cart-count");
    const total = getElement("cart-total");
    const checkoutButton = getElement("checkout-button");

    if (count) count.textContent = getCartQuantity();
    if (total) total.textContent = formatPrice(getCartTotal());

    if (checkoutButton) {
        checkoutButton.disabled = getCartItems().length === 0;
    }

    if (!container) return;

    const items = getCartItems();

    if (items.length === 0) {
        container.innerHTML = `
            <p class="empty-cart">
                ${escapeHTML(getText("empty-cart"))}
            </p>
        `;
        return;
    }

    container.innerHTML = items.map(item => `
        <div class="cart-item">
            <img
                src="${escapeHTML(item.image || "")}"
                alt="${escapeHTML(item.name)}"
                onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=Food';"
            >

            <div class="cart-item-info">
                <h4>${escapeHTML(item.name)}</h4>
                <p>${formatPrice(item.subtotal)}</p>

                <div class="quantity-controls">
                    <button
                        type="button"
                        data-decrease="${escapeHTML(item.id)}"
                        aria-label="Decrease quantity">−</button>

                    <span>${item.quantity}</span>

                    <button
                        type="button"
                        data-increase="${escapeHTML(item.id)}"
                        aria-label="Increase quantity">+</button>
                </div>
            </div>

            <button
                type="button"
                class="remove-item"
                data-remove="${escapeHTML(item.id)}"
                aria-label="Remove item">×</button>
        </div>
    `).join("");
}

/* CART QUANTITY CONTROLS */

function changeQuantity(id, amount) {
    const item = cart.find(entry => entry.id === String(id));
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(entry => entry.id !== String(id));
    }

    saveCart();
}

function removeCartItem(id) {
    cart = cart.filter(item => item.id !== String(id));
    saveCart();
    showToast(getText("removed"));
}

function clearCart() {
    cart = [];
    saveCart();
    showToast(getText("cleared"));
}

/* CART DRAWER */

function openCart() {
    const drawer = getElement("cart-drawer");
    const overlay = getElement("cart-overlay");

    if (!drawer || !overlay) return;

    drawer.classList.add("active");
    overlay.classList.add("active");
    drawer.setAttribute("aria-hidden", "false");

    document.body.classList.add("no-scroll");
}

function closeCart() {
    const drawer = getElement("cart-drawer");
    const overlay = getElement("cart-overlay");

    if (!drawer || !overlay) return;

    drawer.classList.remove("active");
    overlay.classList.remove("active");
    drawer.setAttribute("aria-hidden", "true");

    const anotherModalOpen = document.querySelector(
        ".modal-overlay.active"
    );

    if (!anotherModalOpen) {
        document.body.classList.remove("no-scroll");
    }
}

/* MODALS */

function openModal(id) {
    const modal = getElement(id);
    if (!modal) return;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("no-scroll");
}

function closeModal(id) {
    const modal = getElement(id);
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    const anotherModalOpen = document.querySelector(
        ".modal-overlay.active, .cart-drawer.active"
    );

    if (!anotherModalOpen) {
        document.body.classList.remove("no-scroll");
    }
}

function closeAllModals() {
    document.querySelectorAll(".modal-overlay.active").forEach(modal => {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    });

    closeCart();
    document.body.classList.remove("no-scroll");
}

/* PRODUCT DETAILS */

function viewProduct(id) {
    const product = getProductById(id);
    if (!product) return;

    selectedProductId = String(id);

    const image = getElement("modal-product-image");
    const name = getElement("modal-product-name");
    const description = getElement("modal-product-description");
    const price = getElement("modal-product-price");
    const category = getElement("modal-product-category");

    if (image) {
        image.src = product.image || "";
        image.alt = product.name;
    }

    if (name) name.textContent = product.name;
    if (description) description.textContent = product.description || "";
    if (price) price.textContent = formatPrice(product.price);
    if (category) category.textContent = getCategoryLabel(product.category);

    openModal("product-modal");
}

/* CHECKOUT */

function openCheckout() {
    if (getCartItems().length === 0) {
        showToast(getText("empty"));
        return;
    }

    closeCart();

    const total = getElement("checkout-total");
    if (total) total.textContent = formatPrice(getCartTotal());

    openModal("checkout-modal");
}

/* WHATSAPP MESSAGE */

function createOrderMessage(customer, orderItems, orderTotal) {
    let message = `${getText("orderMessage")}\n\n`;

    message += `*${settings.name}*\n\n`;

    orderItems.forEach((item, index) => {
        const subtotal = Number(item.price) * Number(item.quantity);

        message += `${index + 1}. ${item.name}\n`;
        message += `   ${getText("quantity")}: ${item.quantity}\n`;
        message += `   ${formatPrice(subtotal)}\n\n`;
    });

    message += `*${getText("total")}: ${formatPrice(orderTotal)}*\n\n`;
    message += `*${getText("full-name")}:* ${customer.name}\n`;
    message += `*${getText("your-phone")}:* ${customer.phone}\n`;
    message += `*${getText("delivery-address")}:* ${customer.address}\n`;

    if (customer.notes) {
        message += `*${getText("order-notes")}:* ${customer.notes}\n`;
    }

    return message;
}
/* QR CODE LIBRARY */

function loadQRCodeLibrary() {
    return new Promise((resolve, reject) => {
        if (window.QRCode) {
            resolve();
            return;
        }

        const existingScript = document.querySelector(
            'script[data-qrcode-library="true"]'
        );

        if (existingScript) {
            existingScript.addEventListener("load", resolve, { once: true });
            existingScript.addEventListener("error", reject, { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        script.async = true;
        script.dataset.qrcodeLibrary = "true";

        script.onload = resolve;
        script.onerror = () => reject(
            new Error("QR Code library could not be loaded.")
        );

        document.head.appendChild(script);
    });
}

/* STORE URL */

function createStoreURL() {
    const storeURL = new URL(
        window.location.pathname,
        window.location.origin
    );

    storeURL.searchParams.set("restaurant", currentRestaurantSlug);
    storeURL.searchParams.delete("receipt");

    return storeURL.href;
}

/* STORE QR STYLES */

function addStoreQRStyles() {
    if (getElement("store-qr-styles")) return;

    const style = document.createElement("style");
    style.id = "store-qr-styles";

    style.textContent = `
        #store-qr-button {
            position: fixed;
            bottom: 24px;
            left: 20px;
            z-index: 150;
            border: 0;
            border-radius: 30px;
            padding: 13px 20px;
            background: #171714;
            color: #c59b55;
            font-size: 13px;
            font-weight: bold;
            box-shadow: 0 5px 20px rgba(0,0,0,.20);
            cursor: pointer;
            transition: .25s ease;
        }

        #store-qr-button:hover {
            background: #c59b55;
            color: #171714;
            transform: translateY(-3px);
        }

        #store-qr-modal {
            position: fixed;
            inset: 0;
            z-index: 99990;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 18px;
            background: rgba(0,0,0,.72);
            overflow-y: auto;
        }

        #store-qr-modal.active {
            display: flex;
        }

        #store-qr-modal .store-qr-card {
            width: 100%;
            max-width: 390px;
            padding: 30px 22px;
            background: #fff;
            color: #171714;
            border-radius: 18px;
            text-align: center;
            font-family: Arial, sans-serif;
            box-shadow: 0 15px 50px rgba(0,0,0,.25);
            position: relative;
        }

        #store-qr-modal .store-qr-close {
            position: absolute;
            top: 12px;
            right: 12px;
            width: 34px;
            height: 34px;
            border: 0;
            border-radius: 50%;
            background: #f1eee8;
            color: #171714;
            font-size: 23px;
            cursor: pointer;
        }

        #store-qr-modal .store-qr-title {
            margin: 5px 25px 5px;
            font-family: Georgia, serif;
            font-size: 25px;
        }

        #store-qr-modal .store-qr-subtitle {
            color: #777;
            font-size: 13px;
            margin-bottom: 22px;
        }

        #store-qr-modal .store-qr-code {
            min-height: 210px;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 12px;
            background: #fff;
        }

        #store-qr-modal .store-qr-code img,
        #store-qr-modal .store-qr-code canvas {
            max-width: 100%;
            height: auto;
        }

        #store-qr-modal .store-qr-link {
            display: block;
            margin: 15px 0;
            padding: 10px;
            background: #f7f4ee;
            border-radius: 7px;
            color: #555;
            font-size: 11px;
            overflow-wrap: anywhere;
        }

        #store-qr-modal .store-qr-actions {
            display: flex;
            gap: 10px;
            margin-top: 18px;
        }

        #store-qr-modal .store-qr-actions button {
            flex: 1;
            border: 0;
            border-radius: 7px;
            padding: 12px 8px;
            background: #171714;
            color: #fff;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
        }

        #store-qr-modal .store-qr-actions button:first-child {
            background: #c59b55;
            color: #171714;
        }

        @media (max-width: 480px) {
            #store-qr-button {
                bottom: 16px;
                left: 12px;
                padding: 11px 15px;
                font-size: 12px;
            }
        }

        @media print {
            body * {
                visibility: hidden !important;
            }

            #store-qr-modal,
            #store-qr-modal * {
                visibility: visible !important;
            }

            #store-qr-modal {
                display: flex !important;
                position: absolute !important;
                inset: 0 !important;
                padding: 0 !important;
                background: #fff !important;
                overflow: visible !important;
            }

            #store-qr-modal .store-qr-card {
                max-width: none !important;
                width: 100% !important;
                box-shadow: none !important;
                border: 0 !important;
            }

            #store-qr-modal .store-qr-close,
            #store-qr-modal .store-qr-actions,
            #store-qr-modal .store-qr-link {
                display: none !important;
            }
        }
    `;

    document.head.appendChild(style);
}

/* CREATE STORE QR INTERFACE */

function setupStoreQRCode() {
    if (RECEIPT_TOKEN || !currentRestaurantSlug) return;

    if (getElement("store-qr-button")) return;

    addStoreQRStyles();

    const button = document.createElement("button");
    button.type = "button";
    button.id = "store-qr-button";
    button.textContent = "▦ Restaurant QR";
    button.setAttribute("aria-label", "Show restaurant QR code");

    document.body.appendChild(button);

    const modal = document.createElement("div");
    modal.id = "store-qr-modal";
    modal.setAttribute("aria-hidden", "true");

    modal.innerHTML = `
        <div class="store-qr-card" role="dialog" aria-modal="true"
            aria-labelledby="store-qr-title">

            <button type="button" class="store-qr-close"
                id="store-qr-close" aria-label="Close">×</button>

            <h2 class="store-qr-title" id="store-qr-title">
                ${escapeHTML(settings.name || "Restaurant")}
            </h2>

            <p class="store-qr-subtitle">
                Scan to open our restaurant menu
            </p>

            <div class="store-qr-code" id="store-qr-code">
                Preparing QR code...
            </div>

            <div class="store-qr-link" id="store-qr-link"></div>

            <div class="store-qr-actions">
                <button type="button" id="store-qr-print">
                    Print QR Code
                </button>

                <button type="button" id="store-qr-copy">
                    Copy Store Link
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const storeURL = createStoreURL();

    const linkElement = getElement("store-qr-link");
    if (linkElement) {
        linkElement.textContent = storeURL;
    }

    button.addEventListener("click", openStoreQRCode);

    getElement("store-qr-close")?.addEventListener("click", closeStoreQRCode);

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeStoreQRCode();
        }
    });

    getElement("store-qr-print")?.addEventListener("click", () => {
        window.print();
    });

    getElement("store-qr-copy")?.addEventListener("click", async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(storeURL);
            } else {
                const temporaryInput = document.createElement("textarea");
                temporaryInput.value = storeURL;
                temporaryInput.style.position = "fixed";
                temporaryInput.style.opacity = "0";
                document.body.appendChild(temporaryInput);
                temporaryInput.select();

                const copied = document.execCommand("copy");
                temporaryInput.remove();

                if (!copied) {
                    throw new Error("Copy command failed.");
                }
            }

            showToast("Store link copied successfully.");

        } catch (error) {
            console.error("Store link copy error:", error);
            showToast("Could not copy the store link.");
        }
    });
}

/* OPEN STORE QR */

async function openStoreQRCode() {
    const modal = getElement("store-qr-modal");
    const qrContainer = getElement("store-qr-code");

    if (!modal || !qrContainer) return;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    qrContainer.textContent = "Preparing QR code...";

    try {
        await loadQRCodeLibrary();

        qrContainer.innerHTML = "";

        new QRCode(qrContainer, {
            text: createStoreURL(),
            width: 210,
            height: 210,
            correctLevel: QRCode.CorrectLevel.H
        });

    } catch (error) {
        console.error("Store QR generation error:", error);
        qrContainer.textContent =
            "QR code unavailable. Please check your internet connection.";
    }
}

/* CLOSE STORE QR */

function closeStoreQRCode() {
    const modal = getElement("store-qr-modal");
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    const anotherModalOpen = document.querySelector(
        ".modal-overlay.active, .cart-drawer.active"
    );

    if (!anotherModalOpen) {
        document.body.classList.remove("no-scroll");
    }
}

/* RECEIPT URL */

function createReceiptURL(token) {
    const receiptURL = new URL(
        window.location.pathname,
        window.location.origin
    );

    receiptURL.searchParams.set("restaurant", currentRestaurantSlug);
    receiptURL.searchParams.set("receipt", token);

    return receiptURL.href;
}

/* SHOW ORDER CONFIRMATION */

async function showOrderConfirmation(orderId, receiptURL) {
    let confirmation = getElement("order-confirmation");

    if (!confirmation) {
        confirmation = document.createElement("div");
        confirmation.id = "order-confirmation";

        confirmation.style.cssText = `
            position:fixed;
            inset:0;
            z-index:99999;
            background:rgba(0,0,0,.75);
            display:flex;
            align-items:center;
            justify-content:center;
            padding:20px;
            overflow-y:auto;
        `;

        document.body.appendChild(confirmation);
    }

    confirmation.innerHTML = `
        <div style="
            background:#fff;
            color:#222;
            width:100%;
            max-width:440px;
            padding:28px;
            border-radius:18px;
            text-align:center;
            font-family:Arial,sans-serif;
        ">
            <h2 style="margin-top:0;">Order confirmed!</h2>
            <p>Your order has been saved successfully.</p>

            <p style="font-weight:bold;">Order ID</p>
            <p style="font-size:12px;word-break:break-all;">
                ${escapeHTML(orderId)}
            </p>

            <div id="order-confirmation-qr"
                style="display:flex;justify-content:center;margin:22px auto;">
            </div>

            <p style="font-size:13px;">
                Scan this QR code to view your receipt.
            </p>

            <a href="${escapeHTML(receiptURL)}"
                target="_blank"
                rel="noopener"
                style="
                    display:block;
                    padding:12px;
                    margin-top:15px;
                    background:#222;
                    color:#fff;
                    border-radius:8px;
                    text-decoration:none;
                ">
                View Order Receipt
            </a>

            <button id="close-order-confirmation"
                type="button"
                style="
                    border:0;
                    background:#eee;
                    padding:12px 20px;
                    margin-top:12px;
                    border-radius:8px;
                    cursor:pointer;
                ">
                Close
            </button>
        </div>
    `;

    getElement("close-order-confirmation")?.addEventListener("click", () => {
        confirmation.remove();
    });

    try {
        await loadQRCodeLibrary();

        const qrContainer = getElement("order-confirmation-qr");

        if (qrContainer && window.QRCode) {
            new QRCode(qrContainer, {
                text: receiptURL,
                width: 190,
                height: 190,
                correctLevel: QRCode.CorrectLevel.H
            });
        }
    } catch (error) {
        console.error("QR generation error:", error);

        const qrContainer = getElement("order-confirmation-qr");

        if (qrContainer) {
            qrContainer.textContent =
                "QR unavailable. Use the receipt link above.";
        }
    }
}

/* SHOW PRIVATE RECEIPT PAGE */

async function showReceiptPage(token) {
    document.body.innerHTML = `
        <main id="receipt-loading" style="
            min-height:100vh;
            display:flex;
            align-items:center;
            justify-content:center;
            padding:24px;
            font-family:Arial,sans-serif;
            text-align:center;
        ">
            <div>
                <h2>Loading your receipt...</h2>
                <p>Please wait.</p>
            </div>
        </main>
    `;

    try {
        const { data, error } = await supabaseClient.rpc(
            "get_order_receipt",
            {
                p_tracking_token: token
            }
        );

        if (error) throw error;

        if (!data || !data.order_id) {
            throw new Error("Receipt not found.");
        }

        const items = Array.isArray(data.items) ? data.items : [];

        const itemRows = items.map(item => {
            const quantity = Number(item.quantity) || 0;
            const price = Number(item.unit_price) || 0;

            return `
                <tr>
                    <td style="padding:12px 6px;border-bottom:1px solid #eee;">
                        ${escapeHTML(item.product_name)}
                    </td>
                    <td style="padding:12px 6px;text-align:center;border-bottom:1px solid #eee;">
                        ${quantity}
                    </td>
                    <td style="padding:12px 6px;text-align:right;border-bottom:1px solid #eee;">
                        ${escapeHTML(formatPrice(price * quantity))}
                    </td>
                </tr>
            `;
        }).join("");

        document.body.innerHTML = `
            <main style="
                min-height:100vh;
                background:#f5f5f5;
                padding:25px 15px;
                font-family:Arial,sans-serif;
                color:#222;
            ">
                <section style="
                    max-width:600px;
                    margin:20px auto;
                    background:#fff;
                    border-radius:16px;
                    padding:25px;
                    box-shadow:0 5px 25px rgba(0,0,0,.06);
                ">
                    <h1 style="text-align:center;margin-top:0;">
                        ${escapeHTML(settings.name)}
                    </h1>

                    <h2 style="text-align:center;">Order Receipt</h2>

                    <p style="text-align:center;color:#666;">
                        Order ID
                    </p>

                    <p style="
                        text-align:center;
                        font-size:12px;
                        word-break:break-all;
                    ">
                        ${escapeHTML(data.order_id)}
                    </p>

                    <p style="
                        text-align:center;
                        padding:10px;
                        background:#f3f3f3;
                        border-radius:8px;
                    ">
                        Status: <strong>${escapeHTML(data.status || "pending")}</strong>
                    </p>

                    <table style="
                        width:100%;
                        border-collapse:collapse;
                        margin-top:20px;
                    ">
                        <thead>
                            <tr>
                                <th style="text-align:left;padding:10px 6px;">Item</th>
                                <th style="text-align:center;padding:10px 6px;">Qty</th>
                                <th style="text-align:right;padding:10px 6px;">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemRows}
                        </tbody>
                    </table>

                    <h2 style="text-align:right;margin-top:25px;">
                        Total: ${escapeHTML(formatPrice(data.total))}
                    </h2>

                    <p style="
                        text-align:center;
                        color:#777;
                        font-size:13px;
                        margin-top:30px;
                    ">
                        Thank you for your order!
                    </p>

                    <button type="button"
                        onclick="window.print()"
                        style="
                            width:100%;
                            padding:13px;
                            border:0;
                            border-radius:8px;
                            background:#222;
                            color:#fff;
                            font-size:15px;
                            cursor:pointer;
                        ">
                        Print Receipt
                    </button>
                </section>
            </main>
        `;

    } catch (error) {
        console.error("Receipt loading error:", error);

        document.body.innerHTML = `
            <main style="
                min-height:100vh;
                display:flex;
                align-items:center;
                justify-content:center;
                padding:25px;
                font-family:Arial,sans-serif;
                text-align:center;
            ">
                <div>
                    <h2>Receipt unavailable</h2>
                    <p>${escapeHTML(error.message || "Could not load this receipt.")}</p>
                    <a href="${escapeHTML(
                        window.location.pathname +
                        "?restaurant=" +
                        encodeURIComponent(currentRestaurantSlug)
                    )}">
                        Return to restaurant
                    </a>
                </div>
            </main>
        `;
    }
}

/* SUBMIT ORDER */

async function submitOrder(event) {
    event.preventDefault();

    if (!currentRestaurantId) {
        showToast("Restaurant information is not available.");
        return;
    }

    const form = getElement("checkout-form");

    if (!form || !form.reportValidity()) return;

    const items = getCartItems();

    if (items.length === 0) {
        showToast(getText("empty"));
        closeModal("checkout-modal");
        return;
    }

    const customer = {
        name: getElement("customer-name")?.value.trim() || "",
        phone: getElement("customer-phone")?.value.trim() || "",
        address: getElement("customer-address")?.value.trim() || "",
        notes: getElement("order-notes")?.value.trim() || ""
    };

    if (!customer.name || !customer.phone || !customer.address) {
        showToast(getText("required"));
        return;
    }

    const whatsappNumber = String(settings.whatsapp || "")
        .replace(/\D/g, "");

    if (!whatsappNumber || whatsappNumber.length < 8) {
        showToast(getText("whatsappInvalid"));
        return;
    }

    if (typeof supabaseClient === "undefined") {
        showToast("Supabase connection is missing.");
        return;
    }

    const whatsappWindow = window.open("about:blank", "_blank");

    if (!whatsappWindow) {
        showToast(getText("whatsappBlocked"));
        return;
    }

    try {
        /* VERIFY PRODUCTS */

        const productIds = [...new Set(
            items.map(item => String(item.id))
        )];

        const { data: databaseProducts, error: productsError } =
            await supabaseClient
                .from("products")
                .select("id, restaurant_id, name, price, available")
                .in("id", productIds)
                .eq("restaurant_id", currentRestaurantId);

        if (productsError) {
            throw new Error("Products error: " + productsError.message);
        }

        if (
            !databaseProducts
            || databaseProducts.length !== productIds.length
        ) {
            throw new Error(
                "Some products could not be found in this restaurant. Refresh and try again."
            );
        }

        /* VERIFY RESTAURANT */

        const restaurantIds = [
            ...new Set(
                databaseProducts.map(product => String(product.restaurant_id))
            )
        ];

        if (
            restaurantIds.length !== 1
            || restaurantIds[0] !== String(currentRestaurantId)
        ) {
            throw new Error("Restaurant information is invalid.");
        }

        /* VERIFY PRICES AND QUANTITIES */

        const verifiedItems = items.map(item => {
            const databaseProduct = databaseProducts.find(product => {
                return String(product.id) === String(item.id);
            });

            if (!databaseProduct) {
                throw new Error("A product could not be found.");
            }

            if (databaseProduct.available === false) {
                throw new Error("A product is unavailable.");
            }

            const price = Number(databaseProduct.price);
            const quantity = Number(item.quantity);

            if (
                !Number.isFinite(price)
                || price < 0
                || !Number.isInteger(quantity)
                || quantity <= 0
            ) {
                throw new Error("Invalid product price or quantity.");
            }

            return {
                id: String(databaseProduct.id),
                name: databaseProduct.name,
                quantity,
                price
            };
        });

        const orderTotal = verifiedItems.reduce((total, item) => {
            return total + item.price * item.quantity;
        }, 0);

        /* GENERATE ORDER ID AND PRIVATE TOKEN */

        const orderId = crypto.randomUUID();
        const trackingToken = crypto.randomUUID();

        /* SAVE ORDER */

        const { error: orderError } = await supabaseClient
            .from("orders")
            .insert({
                id: orderId,
                tracking_token: trackingToken,
                restaurant_id: currentRestaurantId,
                customer_name: customer.name,
                customer_phone: customer.phone,
                customer_address: customer.address,
                notes: customer.notes,
                total: orderTotal,
                status: "pending"
            });

        if (orderError) {
            throw new Error("Order save error: " + orderError.message);
        }

        /* SAVE ORDER ITEMS */

        const orderItems = verifiedItems.map(item => ({
            order_id: orderId,
            product_name: item.name,
            quantity: item.quantity,
            unit_price: item.price
        }));

        const { error: itemsError } = await supabaseClient
            .from("order_items")
            .insert(orderItems);

        if (itemsError) {
            throw new Error(
                "Order saved, but order items failed: " +
                itemsError.message
            );
        }

        /* CREATE RECEIPT LINK */

        const receiptURL = createReceiptURL(trackingToken);

        /* CREATE WHATSAPP MESSAGE */

        const message = createOrderMessage(
            customer,
            verifiedItems,
            orderTotal
        );

        const completeMessage =
            message +
            "\n\nOrder ID: " + orderId +
            "\nOrder Receipt: " + receiptURL;

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(completeMessage)}`;

        /* OPEN WHATSAPP */

        whatsappWindow.location.href = whatsappURL;

        /* CLEAR CART AFTER SUCCESSFUL SAVE */

        cart = [];
        saveCart();

        closeModal("checkout-modal");

        showToast("Order saved successfully! WhatsApp is ready.");

        console.log("Order saved successfully:", orderId);

        /* SHOW ORDER QR */

        await showOrderConfirmation(orderId, receiptURL);

    } catch (error) {
        console.error("Submit order error:", error);

        try {
            whatsappWindow.close();
        } catch (closeError) {
            console.warn("Could not close WhatsApp window:", closeError);
        }

        showToast(error.message || "Could not save your order.");
    }
}

/* MOBILE NAVIGATION */

function toggleNavigation() {
    const nav = getElement("main-nav");
    const button = getElement("menu-toggle");

    if (!nav || !button) return;

    const isOpen = nav.classList.toggle("active");
    button.setAttribute("aria-expanded", String(isOpen));
}

function closeNavigation() {
    const nav = getElement("main-nav");
    const button = getElement("menu-toggle");

    if (!nav || !button) return;

    nav.classList.remove("active");
    button.setAttribute("aria-expanded", "false");
}

/* EVENT LISTENERS */

function setupEventListeners() {

    /* LANGUAGE */

    const languageSelector = getElement("language-selector");

    if (languageSelector) {
        languageSelector.addEventListener("change", event => {
            changeLanguage(event.target.value);
        });
    }

    /* CART */

    getElement("open-cart")?.addEventListener("click", openCart);
    getElement("close-cart")?.addEventListener("click", closeCart);
    getElement("cart-overlay")?.addEventListener("click", closeCart);
    getElement("clear-cart")?.addEventListener("click", clearCart);

    getElement("checkout-button")?.addEventListener(
        "click",
        openCheckout
    );

    /* CHECKOUT FORM */

    getElement("checkout-form")?.addEventListener(
        "submit",
        submitOrder
    );

    /* MOBILE NAV */

    getElement("menu-toggle")?.addEventListener(
        "click",
        toggleNavigation
    );

    document.querySelectorAll(".main-nav a").forEach(link => {
        link.addEventListener("click", closeNavigation);
    });

    /* SEARCH */

    getElement("product-search")?.addEventListener("input", renderProducts);

    /* CATEGORY FILTER */

    getElement("category-list")?.addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;

        activeCategory = button.dataset.category;

        renderCategories();
        renderProducts();
    });

    /* PRODUCT ACTIONS */

    getElement("products-container")?.addEventListener("click", event => {
        const addButton = event.target.closest("[data-add-product]");
        const viewButton = event.target.closest("[data-view-product]");

        if (addButton) {
            addToCart(addButton.dataset.addProduct);
        }

        if (viewButton) {
            viewProduct(viewButton.dataset.viewProduct);
        }
    });

    /* CART ACTIONS */

    getElement("cart-items")?.addEventListener("click", event => {
        const increase = event.target.closest("[data-increase]");
        const decrease = event.target.closest("[data-decrease]");
        const remove = event.target.closest("[data-remove]");

        if (increase) {
            changeQuantity(increase.dataset.increase, 1);
        }

        if (decrease) {
            changeQuantity(decrease.dataset.decrease, -1);
        }

        if (remove) {
            removeCartItem(remove.dataset.remove);
        }
    });

    /* PRODUCT MODAL ADD BUTTON */

    getElement("modal-add-to-cart")?.addEventListener("click", () => {
        if (!selectedProductId) return;

        addToCart(selectedProductId);
        closeModal("product-modal");
    });

    /* CLOSE MODALS */

    document.querySelectorAll("[data-close-modal]").forEach(button => {
        button.addEventListener("click", () => {
            closeModal(button.dataset.closeModal);
        });
    });

    document.querySelectorAll(".modal-overlay").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal(modal.id);
            }
        });
    });

    /* ESCAPE KEY */

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeAllModals();
            closeNavigation();
            closeStoreQRCode();
        }
    });

    /* STORAGE SYNC BETWEEN TABS */

    window.addEventListener("storage", event => {

        if (event.key === PRODUCTS_KEY) {
            const updatedProducts = readStorage(PRODUCTS_KEY, []);

            if (Array.isArray(updatedProducts)) {
                products = updatedProducts.filter(product => {
                    return product
                        && product.id !== undefined
                        && product.name !== undefined;
                });

                renderCategories();
                renderProducts();
                renderCart();
            }
        }

        if (event.key === SETTINGS_KEY) {
            const updatedSettings = readStorage(SETTINGS_KEY, {});

            settings = {
                ...defaultSettings,
                ...(updatedSettings && typeof updatedSettings === "object"
                    && !Array.isArray(updatedSettings)
                    ? updatedSettings
                    : {}),
                ...(restaurantSettingsFromDB || {})
            };

            applyStoreSettings();
            renderCart();
        }

        if (event.key === CART_KEY) {
            const updatedCart = readStorage(CART_KEY, []);
            cart = Array.isArray(updatedCart) ? updatedCart : [];

            normalizeCart();
            renderCart();
        }

        if (event.key === LANGUAGE_KEY) {
            const updatedLanguage = readStorage(LANGUAGE_KEY, "en");

            if (["en", "fr", "ar"].includes(updatedLanguage)) {
                currentLanguage = updatedLanguage;
                applyLanguage();
            }
        }
    });
}

/* SHOW RESTAURANT ERROR */

function showRestaurantError() {
    const container = getElement("products-container");
    const emptyMessage = getElement("empty-menu");

    if (container) container.innerHTML = "";

    if (emptyMessage) {
        emptyMessage.hidden = false;
        emptyMessage.textContent =
            "Restaurant not found. Please check the store link.";
    }

    document.title = "Restaurant not found";
}

/* INITIALIZE WEBSITE */

async function initializeWebsite() {

    /* LOAD RESTAURANT FIRST */

    const restaurantLoaded = await loadRestaurantFromSupabase();

    if (!restaurantLoaded) {
        showRestaurantError();
        return;
    }

    /* RECEIPT MODE */

    if (RECEIPT_TOKEN) {
        settings = {
            ...defaultSettings,
            ...(restaurantSettingsFromDB || {})
        };

        await showReceiptPage(RECEIPT_TOKEN);
        return;
    }

    /* LOAD LOCAL DATA */

    initializeData();

    /* APPLY SETTINGS */

    applyStoreSettings();

    /* SETUP EVENTS */

    setupEventListeners();

    /* STORE QR */

    setupStoreQRCode();

    /* APPLY LANGUAGE */

    applyLanguage();

    renderCategories();
    renderProducts();
    renderCart();

    const year = getElement("current-year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    /* LOAD PRODUCTS */

    const productsLoaded = await loadProductsFromSupabase();

    if (!productsLoaded) {
        console.error("Restaurant products could not be loaded.");
    }

    console.log(
        "Restaurant website initialized:",
        currentRestaurantSlug,
        currentRestaurantId
    );
}

/* START */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeWebsite);
} else {
    initializeWebsite();
}
