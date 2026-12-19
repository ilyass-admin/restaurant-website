"use strict";

/* =========================================
   RESTAURANT WEBSITE
   MULTI-RESTAURANT STOREFRONT
   STORE QR + ORDER QR + PRIVATE RECEIPTf
   PRODUCT REVIEWS
========================================= */


/* MULTI-RESTAURANT + TABLE QR */

const urlParams = new URLSearchParams(window.location.search);

const STORE_SLUG = (
    urlParams.get("restaurant") || ""
).trim().toLowerCase();

const RECEIPT_TOKEN = (
    urlParams.get("receipt") || ""
).trim();

const TABLE_QR_TOKEN = (
    urlParams.get("table") || ""
).trim();

let currentRestaurantId = null;
let currentRestaurantSlug = STORE_SLUG;

let currentTableName = "";
let currentTableVerified = false;

/* LOYALTY CHECKOUT STATE */

let loyaltyVerifiedPin = null;
let loyaltyVerifiedPhone = "";
let loyaltyAvailablePoints = 0;
let loyaltyPointsToRedeem = 0;
let loyaltyDiscountAmount = 0;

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
        "place-order": "Place Order",
        search: "Search dishes...",
        added: "Added to cart!",
        removed: "Item removed.",
        cleared: "Cart cleared.",
        required: "Please complete all required fields.",
        empty: "Your cart is empty.",
        unavailable: "This item is unavailable.",
        popular: "Popular",
        quantity: "Quantity",
        mainDishes: "Main Dishes",
        starters: "Starters",
        desserts: "Desserts",
        drinks: "Drinks",
        view: "View",

        reviews: "Reviews",
        "customer-reviews": "Customer Reviews",
        "no-reviews": "No reviews yet. Be the first to review this dish!",
        "write-review": "Write a Review",
        "your-name": "Your Name",
        "your-rating": "Your Rating",
        "your-review": "Your Review",
        "review-placeholder": "Share your experience with this dish...",
        "submit-review": "Submit Review",
        "review-success": "Your review was submitted and is awaiting approval.",
        "review-error": "Could not submit your review. Please try again.",
        "review-name-required": "Please enter your name.",
        "review-text-required": "Please write your review.",
        "review-rating-required": "Please select a rating.",
        "review-login-error": "Reviews are currently unavailable.",
        "review-pending": "Your review is waiting for approval.",
        "loading-reviews": "Loading reviews...",
        "reviews-unavailable": "Reviews could not be loaded.",
        "review-stars": "stars"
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
        "place-order": "Confirmer la commande",
        search: "Rechercher un plat...",
        added: "Ajouté au panier !",
        removed: "Article supprimé.",
        cleared: "Panier vidé.",
        required: "Veuillez remplir les champs obligatoires.",
        empty: "Votre panier est vide.",
        unavailable: "Cet article est indisponible.",
        popular: "Populaire",
        quantity: "Quantité",
        mainDishes: "Plats principaux",
        starters: "Entrées",
        desserts: "Desserts",
        drinks: "Boissons",
        view: "Voir",

        reviews: "Avis",
        "customer-reviews": "Avis des clients",
        "no-reviews": "Aucun avis pour le moment. Soyez le premier à donner votre avis !",
        "write-review": "Écrire un avis",
        "your-name": "Votre nom",
        "your-rating": "Votre note",
        "your-review": "Votre avis",
        "review-placeholder": "Partagez votre expérience avec ce plat...",
        "submit-review": "Envoyer l'avis",
        "review-success": "Votre avis a été envoyé et attend une approbation.",
        "review-error": "Impossible d'envoyer votre avis. Veuillez réessayer.",
        "review-name-required": "Veuillez saisir votre nom.",
        "review-text-required": "Veuillez écrire votre avis.",
        "review-rating-required": "Veuillez choisir une note.",
        "review-login-error": "Les avis sont actuellement indisponibles.",
        "review-pending": "Votre avis attend une approbation.",
        "loading-reviews": "Chargement des avis...",
        "reviews-unavailable": "Impossible de charger les avis.",
        "review-stars": "étoiles"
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
        "place-order": "تأكيد الطلب",
        search: "ابحث عن الأطباق...",
        added: "تمت الإضافة إلى السلة!",
        removed: "تم حذف المنتج.",
        cleared: "تم إفراغ السلة.",
        required: "يرجى ملء جميع المعلومات المطلوبة.",
        empty: "السلة فارغة.",
        unavailable: "هذا المنتج غير متوفر.",
        popular: "الأكثر طلباً",
        quantity: "الكمية",
        mainDishes: "الأطباق الرئيسية",
        starters: "المقبلات",
        desserts: "الحلويات",
        drinks: "المشروبات",
        view: "عرض",

        reviews: "التقييمات",
        "customer-reviews": "تقييمات الزبائن",
        "no-reviews": "لا توجد تقييمات بعد. كن أول من يقيم هذا الطبق!",
        "write-review": "أضف تقييماً",
        "your-name": "اسمك",
        "your-rating": "تقييمك",
        "your-review": "رأيك",
        "review-placeholder": "شاركنا تجربتك مع هذا الطبق...",
        "submit-review": "إرسال التقييم",
        "review-success": "تم إرسال تقييمك وهو الآن في انتظار الموافقة.",
        "review-error": "تعذر إرسال تقييمك. حاول مرة أخرى.",
        "review-name-required": "يرجى إدخال اسمك.",
        "review-text-required": "يرجى كتابة رأيك.",
        "review-rating-required": "يرجى اختيار عدد النجوم.",
        "review-login-error": "التقييمات غير متاحة حالياً.",
        "review-pending": "تقييمك في انتظار الموافقة.",
        "loading-reviews": "جاري تحميل التقييمات...",
        "reviews-unavailable": "تعذر تحميل التقييمات.",
        "review-stars": "نجوم"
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

/* PRODUCT REVIEWS STATE */

let activeReviewProductId = null;
let selectedReviewRating = 0;
let reviewModalSubmitting = false;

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
            footerDescription: data.footer_description || "",

            instagram: data.instagram || "",
            facebook: data.facebook || "",
            tiktok: data.tiktok || "",
            youtube: data.youtube || "",

            /* ORDER METHODS */
            deliveryEnabled: data.delivery_enabled !== false,
            dineInEnabled: data.dine_in_enabled === true,
            takeawayEnabled: data.takeaway_enabled === true,

            /* LOYALTY */
            loyaltyEnabled: data.loyalty_enabled === true,
            loyaltyPointsPerOrder:
                Number(data.loyalty_points_per_order) || 1,
            loyaltyRewardPoints:
                Number(data.loyalty_reward_points) || 10,
            loyaltyRewardDiscount:
                Number(data.loyalty_reward_discount) || 10,
            loyaltyRewardsEnabled:
                data.loyalty_rewards_enabled !== false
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

    // SOCIAL MEDIA LINKS

    const socialLinks = {
        instagram: "social-instagram",
        facebook: "social-facebook",
        tiktok: "social-tiktok",
        youtube: "social-youtube"
    };

    let hasSocialLinks = false;

    Object.entries(socialLinks).forEach(([key, id]) => {
        const link = getElement(id);
        if (!link) return;

        const url = String(settings[key] || "").trim();

        if (url) {
            link.href = url;
            link.hidden = false;
            hasSocialLinks = true;
        } else {
            link.removeAttribute("href");
            link.hidden = true;
        }
    });

    const socialContainer = getElement("footer-social-links");

    if (socialContainer) {
        socialContainer.hidden = !hasSocialLinks;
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

    if (activeReviewProductId) {
        renderReviewModalContent();
    }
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
                            class="product-reviews-button"
                            data-open-reviews="${escapeHTML(product.id)}">
                            ${escapeHTML(getText("reviews"))}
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

    activeReviewProductId = null;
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

/* =========================================
   PRODUCT REVIEWS
========================================= */

/* VALIDATE UUID */

function isValidUUID(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        String(value || "")
    );
}

/* REVIEW STYLES */

function addProductReviewStyles() {
    if (getElement("product-review-styles")) return;

    const style = document.createElement("style");
    style.id = "product-review-styles";

    style.textContent = `
        .product-actions {
            flex-wrap: wrap;
        }

        .product-reviews-button {
            border: 1px solid #c59b55;
            background: transparent;
            color: #c59b55;
            padding: 9px 12px;
            border-radius: 6px;
            font-size: 12px;
            cursor: pointer;
            transition: .2s ease;
        }

        .product-reviews-button:hover {
            background: #c59b55;
            color: #171714;
        }

        #product-reviews-modal {
            position: fixed;
            inset: 0;
            z-index: 99980;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 18px;
            background: rgba(0,0,0,.72);
            overflow-y: auto;
        }

        #product-reviews-modal.active {
            display: flex;
        }

        #product-reviews-modal .review-modal-card {
            position: relative;
            width: 100%;
            max-width: 520px;
            max-height: 90vh;
            overflow-y: auto;
            padding: 26px 22px;
            border-radius: 16px;
            background: #fff;
            color: #222;
            font-family: Arial, sans-serif;
        }

        #product-reviews-modal .review-close {
            position: absolute;
            top: 12px;
            right: 12px;
            width: 34px;
            height: 34px;
            border: 0;
            border-radius: 50%;
            background: #f1eee8;
            color: #222;
            font-size: 22px;
            cursor: pointer;
        }

        #product-reviews-modal .review-title {
            margin: 0 35px 6px 0;
            font-family: Georgia, serif;
            font-size: 23px;
        }

        #product-reviews-modal .review-summary {
            margin: 12px 0 20px;
            padding: 14px;
            background: #f8f5ef;
            border-radius: 9px;
        }

        #product-reviews-modal .review-average {
            font-size: 28px;
            font-weight: bold;
        }

        #product-reviews-modal .review-stars {
            color: #c59b55;
            letter-spacing: 2px;
        }

        #product-reviews-modal .review-list {
            display: grid;
            gap: 12px;
            margin-bottom: 24px;
        }

        #product-reviews-modal .review-item {
            padding: 14px;
            border: 1px solid #eee;
            border-radius: 9px;
        }

        #product-reviews-modal .review-item-name {
            font-weight: bold;
            margin-bottom: 5px;
        }

        #product-reviews-modal .review-item-date {
            color: #888;
            font-size: 11px;
            margin-top: 7px;
        }

        #product-reviews-modal .review-form {
            border-top: 1px solid #eee;
            padding-top: 20px;
        }

        #product-reviews-modal .review-form label {
            display: block;
            margin: 12px 0 6px;
            font-size: 13px;
            font-weight: bold;
        }

        #product-reviews-modal .review-form input,
        #product-reviews-modal .review-form textarea {
            width: 100%;
            padding: 11px;
            border: 1px solid #ddd;
            border-radius: 7px;
            font: inherit;
            font-size: 14px;
            box-sizing: border-box;
        }

        #product-reviews-modal .review-form textarea {
            min-height: 90px;
            resize: vertical;
        }

        #product-reviews-modal .review-rating-buttons {
            display: flex;
            gap: 5px;
            margin: 8px 0;
        }

        #product-reviews-modal .review-rating-button {
            border: 0;
            background: transparent;
            color: #ccc;
            font-size: 30px;
            cursor: pointer;
            padding: 2px;
        }

        #product-reviews-modal .review-rating-button.selected {
            color: #c59b55;
        }

        #product-reviews-modal .review-submit {
            width: 100%;
            margin-top: 15px;
            padding: 13px;
            border: 0;
            border-radius: 7px;
            background: #171714;
            color: #fff;
            font-weight: bold;
            cursor: pointer;
        }

        #product-reviews-modal .review-submit:disabled {
            opacity: .6;
            cursor: not-allowed;
        }

        #product-reviews-modal .review-message {
            margin-top: 12px;
            padding: 10px;
            border-radius: 7px;
            font-size: 13px;
            line-height: 1.5;
        }

        #product-reviews-modal .review-message.success {
            background: #eaf6ed;
            color: #216b35;
        }

        #product-reviews-modal .review-message.error {
            background: #fff0f0;
            color: #a52a2a;
        }

        #product-reviews-modal [hidden] {
            display: none !important;
        }

        @media (max-width: 480px) {
            #product-reviews-modal {
                padding: 10px;
            }

            #product-reviews-modal .review-modal-card {
                padding: 23px 16px;
            }
        }
    `;

    document.head.appendChild(style);
}

/* CREATE REVIEW MODAL */

function setupProductReviewModal() {
    if (getElement("product-reviews-modal")) return;

    addProductReviewStyles();

    const modal = document.createElement("div");
    modal.id = "product-reviews-modal";
    modal.className = "modal-overlay";
    modal.setAttribute("aria-hidden", "true");

    modal.innerHTML = `
        <div class="review-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title">

            <button type="button"
                class="review-close"
                data-review-close
                aria-label="Close">×</button>

            <h2 class="review-title" id="review-modal-title"></h2>

            <div id="review-modal-content">
                <p>${escapeHTML(getText("loading-reviews"))}</p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", event => {
        if (
            event.target === modal
            || event.target.closest("[data-review-close]")
        ) {
            closeProductReviews();
        }

        const ratingButton = event.target.closest(
            "[data-review-rating]"
        );

        if (ratingButton) {
            selectedReviewRating = Number(
                ratingButton.dataset.reviewRating
            );

            renderReviewRatingButtons();
        }
    });

    modal.addEventListener("submit", event => {
        if (event.target.id === "product-review-form") {
            submitProductReview(event);
        }
    });
}

/* OPEN PRODUCT REVIEWS */

async function openProductReviews(productId) {
    const product = getProductById(productId);

    if (!product) {
        showToast(getText("reviews-unavailable"));
        return;
    }

    if (!isValidUUID(product.id)) {
        showToast(getText("reviews-unavailable"));
        return;
    }

    if (!isValidUUID(currentRestaurantId)) {
        showToast(getText("reviews-unavailable"));
        return;
    }

    activeReviewProductId = String(product.id);
    selectedReviewRating = 0;
    reviewModalSubmitting = false;

    setupProductReviewModal();

    const modal = getElement("product-reviews-modal");
    const title = getElement("review-modal-title");

    if (title) {
        title.textContent =
            `${getText("customer-reviews")} - ${product.name}`;
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("no-scroll");

    const content = getElement("review-modal-content");

    if (content) {
        content.innerHTML =
            `<p>${escapeHTML(getText("loading-reviews"))}</p>`;
    }

    await loadApprovedProductReviews(product.id);
}

/* CLOSE PRODUCT REVIEWS */

function closeProductReviews() {
    const modal = getElement("product-reviews-modal");

    if (modal) {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    }

    activeReviewProductId = null;
    selectedReviewRating = 0;
    reviewModalSubmitting = false;

    const anotherModalOpen = document.querySelector(
        ".modal-overlay.active, .cart-drawer.active"
    );

    if (!anotherModalOpen) {
        document.body.classList.remove("no-scroll");
    }
}

/* LOAD APPROVED REVIEWS */

async function loadApprovedProductReviews(productId) {
    const content = getElement("review-modal-content");
    if (!content) return;

    if (
        typeof supabaseClient === "undefined"
        || !supabaseClient
    ) {
        content.innerHTML =
            `<p>${escapeHTML(getText("reviews-unavailable"))}</p>`;
        return;
    }

    try {
        const { data, error } = await supabaseClient
            .from("product_reviews")
            .select("customer_name, rating, review_text, created_at")
            .eq("product_id", productId)
            .eq("restaurant_id", currentRestaurantId)
            .eq("is_approved", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        if (activeReviewProductId !== String(productId)) return;

        renderReviewModalContent(Array.isArray(data) ? data : []);

    } catch (error) {
        console.error("Load product reviews error:", error);

        content.innerHTML =
            `<p>${escapeHTML(getText("reviews-unavailable"))}</p>`;
    }
}

/* RENDER REVIEW MODAL */

function renderReviewModalContent(reviews = []) {
    const content = getElement("review-modal-content");
    if (!content) return;

    const safeReviews = Array.isArray(reviews) ? reviews : [];

    const total = safeReviews.length;

    const average = total
        ? safeReviews.reduce((sum, review) => {
            return sum + (Number(review.rating) || 0);
        }, 0) / total
        : 0;

    const reviewCards = safeReviews.map(review => {
        const rating = Math.max(
            0,
            Math.min(5, Number(review.rating) || 0)
        );

        const date = review.created_at
            ? new Date(review.created_at)
            : null;

        const formattedDate = date && !Number.isNaN(date.getTime())
            ? date.toLocaleDateString()
            : "";

        return `
            <article class="review-item">
                <div class="review-item-name">
                    ${escapeHTML(review.customer_name || "")}
                </div>

                <div class="review-stars" aria-label="${rating} / 5">
                    ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
                </div>

                <p>${escapeHTML(review.review_text || "")}</p>

                <div class="review-item-date">
                    ${escapeHTML(formattedDate)}
                </div>
            </article>
        `;
    }).join("");

    content.innerHTML = `
        <div class="review-summary">
            ${
                total
                    ? `
                        <div class="review-average">
                            ${average.toFixed(1)} / 5
                        </div>
                        <div class="review-stars">
                            ${"★".repeat(Math.round(average))}
                            ${"☆".repeat(5 - Math.round(average))}
                        </div>
                        <p>${total} ${escapeHTML(getText("reviews"))}</p>
                    `
                    : `<p>${escapeHTML(getText("no-reviews"))}</p>`
            }
        </div>

        <div class="review-list">
            ${reviewCards}
        </div>

        <form class="review-form" id="product-review-form">

            <h3>${escapeHTML(getText("write-review"))}</h3>

            <label for="review-customer-name">
                ${escapeHTML(getText("your-name"))}
            </label>

            <input
                type="text"
                id="review-customer-name"
                name="customer_name"
                maxlength="100"
                required
            >

            <label>
                ${escapeHTML(getText("your-rating"))}
            </label>

            <div class="review-rating-buttons"
                id="review-rating-buttons"
                role="group"
                aria-label="${escapeHTML(getText("your-rating"))}">

                ${[1, 2, 3, 4, 5].map(rating => `
                    <button
                        type="button"
                        class="review-rating-button"
                        data-review-rating="${rating}"
                        aria-label="${rating} stars"
                        aria-pressed="false">★</button>
                `).join("")}

            </div>

            <label for="review-customer-text">
                ${escapeHTML(getText("your-review"))}
            </label>

            <textarea
                id="review-customer-text"
                name="review_text"
                maxlength="2000"
                required
                placeholder="${escapeHTML(getText("review-placeholder"))}"
            ></textarea>

            <button
                type="submit"
                class="review-submit"
                id="review-submit-button">
                ${escapeHTML(getText("submit-review"))}
            </button>

            <div
                id="review-form-message"
                class="review-message"
                role="status"
                aria-live="polite"
                hidden>
            </div>

        </form>
    `;

    renderReviewRatingButtons();
}

/* UPDATE STAR SELECTION */

function renderReviewRatingButtons() {
    const buttons = document.querySelectorAll(
        "#review-rating-buttons [data-review-rating]"
    );

    buttons.forEach(button => {
        const rating = Number(button.dataset.reviewRating);
        const selected = rating <= selectedReviewRating;

        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(
            rating === selectedReviewRating
        ));
    });
}

/* SUBMIT PRODUCT REVIEW */

async function submitProductReview(event) {
    event.preventDefault();

    if (reviewModalSubmitting) return;

    const form = getElement("product-review-form");
    const submitButton = getElement("review-submit-button");

    if (!form || !form.reportValidity()) return;

    const product = getProductById(activeReviewProductId);

    if (
        !product ||
        !isValidUUID(product.id) ||
        !isValidUUID(currentRestaurantId)
    ) {
        showReviewFormMessage(getText("review-error"), "error");
        return;
    }

    const customerName = getElement("review-customer-name")?.value.trim() || "";
    const reviewText = getElement("review-customer-text")?.value.trim() || "";

    if (!customerName) {
        showReviewFormMessage(getText("review-name-required"), "error");
        return;
    }

    if (!reviewText) {
        showReviewFormMessage(getText("review-text-required"), "error");
        return;
    }

    if (
        !Number.isInteger(selectedReviewRating) ||
        selectedReviewRating < 1 ||
        selectedReviewRating > 5
    ) {
        showReviewFormMessage(getText("review-rating-required"), "error");
        return;
    }

    if (!supabaseClient) {
        showReviewFormMessage(getText("reviews-unavailable"), "error");
        return;
    }

    reviewModalSubmitting = true;

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = getText("review-pending");
    }

    try {
        const { error } = await supabaseClient
            .from("product_reviews")
            .insert({
                product_id: product.id,
                restaurant_id: currentRestaurantId,
                customer_name: customerName,
                rating: selectedReviewRating,
                review_text: reviewText
            });

        if (error) {
            console.error("PRODUCT REVIEW INSERT ERROR:", error);
            showReviewFormMessage(error.message, "error");
            return;
        }
form.reset();

selectedReviewRating = 0;

showReviewFormMessage(
    getText("review-success"),
    "success"
);

renderReviewRatingButtons();
       

    } catch (error) {
        console.error("Submit product review error:", error);

        showReviewFormMessage(
            getText("review-error"),
            "error"
        );

    } finally {
        reviewModalSubmitting = false;

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = getText("submit-review");
        }
    }
}

/* REVIEW FORM MESSAGE */

function showReviewFormMessage(message, type) {
    const messageBox = getElement("review-form-message");
    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = `review-message ${type}`;
    messageBox.hidden = false;
}

/* RERENDER REVIEWS AFTER LANGUAGE CHANGE */

function renderReviewModalContentAfterLanguageChange() {
    if (!activeReviewProductId) return;

    const content = getElement("review-modal-content");

    if (content) {
        content.innerHTML =
            `<p>${escapeHTML(getText("loading-reviews"))}</p>`;
    }

    loadApprovedProductReviews(activeReviewProductId);
}

/* CHECKOUT */

async function loadCustomerLoyaltyPoints(phone, pin) {
    if (
        !currentRestaurantId ||
        !currentRestaurantSlug ||
       !settings.loyaltyEnabled ||
!settings.loyaltyRewardsEnabled ||
        !phone ||
        !/^\d{6}$/.test(String(pin || ""))
    ) {
        return null;
    }

    try {
        const { data, error } = await supabaseClient.rpc(
            "verify_loyalty_pin",
            {
                p_restaurant_slug: currentRestaurantSlug,
                p_customer_phone: phone.trim(),
                p_pin: String(pin)
            }
        );

        if (error) throw error;

        if (!data || data.success !== true) {
            return null;
        }

        return Number(data.points_balance) || 0;

    } catch (error) {
        console.error("Loyalty PIN verification error:", error);
        return null;
    }
}


function openCheckout() {
    if (getCartItems().length === 0) {
        showToast(getText("empty"));
        return;
    }

    closeCart();

    /* UPDATE ORDER TOTAL */

    const total = getElement("checkout-total");

    if (total) {
        total.textContent = formatPrice(getCartTotal());
    }

    /* ORDER TYPE SETTINGS */

    const orderTypeSelect = getElement("order-type");
    const addressField = getElement("customer-address");
    const checkoutForm = getElement("checkout-form");

    const addressLabel = checkoutForm
        ? checkoutForm.querySelector('label[for="customer-address"]')
        : null;

    const orderTypeContainer = orderTypeSelect
        ? orderTypeSelect.closest(".checkout-order-type")
        : null;

    /* VERIFY TABLE QR STATE */

    const tableOrdering = Boolean(TABLE_QR_TOKEN);

    if (
        tableOrdering &&
        (!currentTableVerified || !currentTableName)
    ) {
        showToast("This table QR code has not been verified.");
        return;
    }

    /* AVAILABLE ORDER TYPES */

    const availableOrderTypes = {
        delivery: settings.deliveryEnabled === true,

        dine_in:
            settings.dineInEnabled === true &&
            tableOrdering &&
            currentTableVerified === true,

        takeaway: settings.takeawayEnabled === true
    };

    if (tableOrdering && !availableOrderTypes.dine_in) {
        showToast("Dine-in ordering is currently unavailable.");
        return;
    }

    if (orderTypeSelect) {
        Array.from(orderTypeSelect.options).forEach(option => {
            option.hidden = availableOrderTypes[option.value] !== true;
            option.disabled = availableOrderTypes[option.value] !== true;
        });

        const firstAvailableType = Object.keys(availableOrderTypes)
            .find(type => availableOrderTypes[type] === true);

        if (!firstAvailableType) {
            showToast("No order methods are currently available.");
            return;
        }

        if (tableOrdering) {
            orderTypeSelect.value = "dine_in";
        } else if (availableOrderTypes[orderTypeSelect.value] !== true) {
            orderTypeSelect.value = firstAvailableType;
        }

        if (orderTypeContainer) {
            orderTypeContainer.hidden = tableOrdering ||
                Object.values(availableOrderTypes).filter(Boolean).length <= 1;
        }

        orderTypeSelect.onchange = updateAddressVisibility;
    }

    /* ADDRESS VISIBILITY */

    function updateAddressVisibility() {
        const isDelivery = orderTypeSelect
            ? orderTypeSelect.value === "delivery"
            : true;

        if (addressField) {
            addressField.hidden = !isDelivery;
            addressField.required = isDelivery;

            if (!isDelivery) {
                addressField.value = "";
            }
        }

        if (addressLabel) {
            addressLabel.hidden = !isDelivery;
        }
    }

    updateAddressVisibility();
   
/* TABLE ORDER INFORMATION */

const tableOrderInfo = getElement("table-order-info");
const tableOrderInfoText = getElement("table-order-info-text");

if (
    tableOrderInfo &&
    tableOrderInfoText &&
    tableOrdering &&
    currentTableVerified &&
    currentTableName
) {
    tableOrderInfoText.textContent =
        `Dine-in · ${currentTableName}`;

    tableOrderInfo.hidden = false;
} else if (tableOrderInfo) {
    tableOrderInfo.hidden = true;
}
    /* LOYALTY VISIBILITY */

    const loyaltySection = getElement("checkout-loyalty-section");
    const loyaltyControls = getElement("loyalty-redemption-controls");
    const loyaltyMessage = getElement("loyalty-message");
    const loyaltyPin = getElement("loyalty-pin");

    const loyaltyAvailable =
        settings.loyaltyEnabled === true &&
        settings.loyaltyRewardsEnabled === true;

    if (loyaltySection) {
        loyaltySection.hidden = !loyaltyAvailable;
    }

    /* RESET PREVIOUS LOYALTY SESSION */

    loyaltyVerifiedPin = null;
    loyaltyVerifiedPhone = "";
    loyaltyAvailablePoints = 0;
    loyaltyPointsToRedeem = 0;
    loyaltyDiscountAmount = 0;

    if (loyaltyControls) loyaltyControls.hidden = true;
    if (loyaltyMessage) loyaltyMessage.textContent = "";
    if (loyaltyPin) loyaltyPin.value = "";

    const pointsInput = getElement("loyalty-points-to-redeem");
    const pointsDisplay = getElement("loyalty-available-points");
    const discountPreview = getElement("loyalty-discount-preview");

    if (pointsInput) pointsInput.value = "1";
    if (pointsDisplay) pointsDisplay.textContent = "0";

    if (discountPreview) {
        discountPreview.textContent = formatPrice(0);
    }

    openModal("checkout-modal");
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

function showOrderConfirmation(orderId, receiptURL) {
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
            <p>Your order has been saved successfully.</p>

            <p style="font-weight:bold;">Order ID</p>
            <p style="font-size:12px;word-break:break-all;">
                ${escapeHTML(orderId)}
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
}

/* SHOW PRIVATE RECEIPT PAGE */


async function showReceiptPage(token) {
    document.body.innerHTML = `
        <main style="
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

    let lastRenderedSnapshot = "";
    let isRefreshing = false;

    function normalizeStatus(status) {
        const value = String(status || "pending")
            .trim()
            .toLowerCase()
            .replace(/[\s-]+/g, "_");

        const statuses = {
            pending: "New",
            new: "New",
            preparing: "Preparing",
            ready: "Ready",
            delivered: "Delivered",
            cancelled: "Cancelled",
            canceled: "Cancelled"
        };

        return statuses[value] ||
            value.replace(/_/g, " ").replace(/\b\w/g, letter => letter.toUpperCase());
    }

    async function loadQRCodeLibrary() {
        if (window.QRCode) return;

        await new Promise((resolve, reject) => {
            const existingScript = document.querySelector(
                'script[src*="qrcodejs"]'
            );

            if (existingScript) {
                existingScript.addEventListener("load", resolve, { once: true });
                existingScript.addEventListener("error", reject, { once: true });

                if (window.QRCode) resolve();
                return;
            }

            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });

        if (!window.QRCode) {
            throw new Error("QR Code library could not be loaded.");
        }
    }

    function renderReceipt(data) {
        const items = Array.isArray(data.items) ? data.items : [];
        const loyalty = data.loyalty || {};
        const status = normalizeStatus(data.status);

        const steps = ["New", "Preparing", "Ready", "Delivered"];
        const currentStep = steps.indexOf(status);

        const progressHTML = `
            <section style="margin:25px 0 30px;">
                <h3 style="text-align:center;margin-bottom:22px;">
                    Order Progress
                </h3>

                <div style="
                    display:flex;
                    align-items:flex-start;
                    width:100%;
                ">
                    ${steps.map((step, index) => {
                        const completed = currentStep >= index;
                        const connectorCompleted = currentStep > index;

                        return `
                            <div style="
                                flex:1;
                                position:relative;
                                text-align:center;
                            ">
                                ${
                                    index < steps.length - 1
                                    ? `
                                        <div style="
                                            position:absolute;
                                            top:14px;
                                            left:calc(50% + 15px);
                                            width:calc(100% - 30px);
                                            height:3px;
                                            background:${connectorCompleted ? "#8b7656" : "#e5e5e5"};
                                        "></div>
                                    `
                                    : ""
                                }

                                <div style="
                                    position:relative;
                                    z-index:1;
                                    width:30px;
                                    height:30px;
                                    margin:0 auto 9px;
                                    border-radius:50%;
                                    background:${completed ? "#8b7656" : "#e5e5e5"};
                                    color:white;
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    font-size:13px;
                                    font-weight:bold;
                                ">
                                    ${completed ? "✓" : index + 1}
                                </div>

                                <div style="
                                    font-size:11px;
                                    color:${completed ? "#5e4b32" : "#999"};
                                    font-weight:${completed ? "bold" : "normal"};
                                ">
                                    ${step}
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>

                ${
                    status === "Cancelled"
                    ? `
                        <p style="text-align:center;color:#b33;margin-top:15px;">
                            This order was cancelled.
                        </p>
                    `
                    : ""
                }
            </section>
        `;

        const itemRows = items.map(item => {
            const quantity = Number(item.quantity) || 0;
            const price = Number(item.unit_price) || 0;

            return `
                <tr>
                    <td style="padding:12px 6px;border-bottom:1px solid #eee;">
                        ${escapeHTML(item.product_name || "")}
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

        let loyaltySection = "";

        if (loyalty.enabled) {
            const pointsEarned = Number(loyalty.points_earned) || 0;
            const pointsBalance = Number(loyalty.points_balance) || 0;
            const rewardPoints = Number(loyalty.reward_points) || 10;
            const rewardDiscount = Number(loyalty.reward_discount) || 10;

            loyaltySection = `
                <section style="
                    margin-top:25px;
                    padding:20px;
                    background:#f8f7f2;
                    border:1px solid #e8e3d5;
                    border-radius:12px;
                ">
                    <h2 style="margin-top:0;text-align:center;">
                        Loyalty Rewards
                    </h2>

                    ${
                        status === "Delivered"
                        ? `
                            <p style="text-align:center;">
                                Points earned from this order:
                                <strong>+${pointsEarned}</strong>
                            </p>
                        `
                        : `
                            <p style="text-align:center;color:#777;">
                                Points will be added after your order is delivered.
                            </p>
                        `
                    }

                    <p style="text-align:center;font-size:22px;">
                        <strong>${pointsBalance}</strong>
                        <br>
                        <span style="font-size:13px;color:#666;">
                            Your total points balance
                        </span>
                    </p>

                    ${
                        loyalty.rewards_enabled
                        ? `
                            <p style="text-align:center;margin-bottom:0;">
                                Collect ${rewardPoints} points to receive
                                ${escapeHTML(formatPrice(rewardDiscount))} discount.
                            </p>
                        `
                        : ""
                    }
                </section>
            `;
        }

        document.body.innerHTML = `
            <style>
                @media print {
                    body {
                        background: white !important;
                    }

                    #receipt-print-button {
                        display: none !important;
                    }

                    #receipt-card {
                        box-shadow: none !important;
                        margin: 0 auto !important;
                    }
                }
            </style>

            <main style="
                min-height:100vh;
                background:#f5f5f5;
                padding:25px 15px;
                font-family:Arial,sans-serif;
                color:#222;
            ">
                <section id="receipt-card" style="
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
                        Status: <strong>${escapeHTML(status)}</strong>
                    </p>

                    ${progressHTML}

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

                    ${loyaltySection}

                    <section style="
                        margin-top:30px;
                        padding:20px;
                        text-align:center;
                        border:1px solid #eee;
                        border-radius:12px;
                    ">
                        <h3 style="margin-top:0;">
                            Scan to Track Your Order
                        </h3>

                        <div id="receipt-order-qr" style="
                            display:flex;
                            justify-content:center;
                            align-items:center;
                            margin:15px auto;
                        "></div>

                        <p style="
                            color:#777;
                            font-size:12px;
                            margin-bottom:0;
                        ">
                            Scan this QR code to open this order receipt.
                        </p>
                    </section>

                    <p style="
                        text-align:center;
                        color:#777;
                        font-size:13px;
                        margin-top:30px;
                    ">
                        Thank you for your order!
                    </p>

                    <button id="receipt-print-button" type="button"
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

        loadQRCodeLibrary()
            .then(() => {
                const qrContainer = document.getElementById("receipt-order-qr");

                if (qrContainer) {
                    qrContainer.innerHTML = "";

                    new QRCode(qrContainer, {
                        text: window.location.href,
                        width: 180,
                        height: 180,
                        correctLevel: QRCode.CorrectLevel.M
                    });
                }
            })
            .catch(error => {
                console.error("Receipt QR error:", error);

                const qrContainer = document.getElementById("receipt-order-qr");

                if (qrContainer) {
                    qrContainer.textContent = "QR code could not be loaded.";
                }
            });
    }

    async function refreshReceipt(initialLoad = false) {
        if (isRefreshing) return;

        isRefreshing = true;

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

            const snapshot = JSON.stringify({
                status: data.status,
                loyalty: data.loyalty
            });

            if (initialLoad || snapshot !== lastRenderedSnapshot) {
                lastRenderedSnapshot = snapshot;
                renderReceipt(data);
            }

        } catch (error) {
            console.error("Receipt loading error:", error);

            if (initialLoad) {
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
        } finally {
            isRefreshing = false;
        }
    }

    await refreshReceipt(true);

    setInterval(() => {
        refreshReceipt(false);
    }, 10000);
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

    /* GET ORDER TYPE */

    const orderTypeSelect = getElement("order-type");

    const orderType = orderTypeSelect
        ? orderTypeSelect.value
        : "";

    const availableOrderTypes = {
        delivery: settings.deliveryEnabled === true,

        dine_in:
            settings.dineInEnabled === true &&
            Boolean(TABLE_QR_TOKEN) &&
            currentTableVerified === true,

        takeaway: settings.takeawayEnabled === true
    };

    if (
        !Object.prototype.hasOwnProperty.call(
            availableOrderTypes,
            orderType
        ) ||
        availableOrderTypes[orderType] !== true
    ) {
        showToast("This order method is not available.");
        return;
    }

    /* VERIFY TABLE */

    if (
        orderType === "dine_in" &&
        (
            !TABLE_QR_TOKEN ||
            !currentTableVerified ||
            !currentTableName
        )
    ) {
        showToast("The table QR code is invalid or not verified.");
        return;
    }

    /* GET CUSTOMER INFORMATION */

    const customer = {
        name: getElement("customer-name")?.value.trim() || "",
        phone: getElement("customer-phone")?.value.trim() || "",
        address: getElement("customer-address")?.value.trim() || "",
        notes: getElement("order-notes")?.value.trim() || ""
    };

    if (
        !customer.name ||
        !customer.phone ||
        (
            orderType === "delivery" &&
            !customer.address
        )
    ) {
        showToast(getText("required"));
        return;
    }

    if (typeof supabaseClient === "undefined") {
        showToast("Supabase connection is missing.");
        return;
    }

    /* VERIFY LOYALTY SELECTION */

    const redeemingPoints = loyaltyPointsToRedeem > 0;

    if (redeemingPoints) {
        if (
            !loyaltyVerifiedPin ||
            !loyaltyVerifiedPhone ||
            customer.phone !== loyaltyVerifiedPhone ||
            !Number.isInteger(loyaltyPointsToRedeem) ||
            loyaltyPointsToRedeem > loyaltyAvailablePoints ||
            loyaltyDiscountAmount <= 0
        ) {
            showToast(
                "Please verify your phone and PIN before using loyalty points."
            );
            return;
        }
    }

    try {
        /* VERIFY PRODUCTS FROM DATABASE */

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
            throw new Error(
                "Products error: " + productsError.message
            );
        }

        if (
            !databaseProducts ||
            databaseProducts.length !== productIds.length
        ) {
            throw new Error(
                "Some products could not be found. Refresh and try again."
            );
        }

        /* VERIFY PRODUCT DATA */

        const verifiedItems = items.map(item => {
            const databaseProduct = databaseProducts.find(product => {
                return String(product.id) === String(item.id);
            });

            if (!databaseProduct) {
                throw new Error("A product could not be found.");
            }

            if (
                String(databaseProduct.restaurant_id) !==
                String(currentRestaurantId)
            ) {
                throw new Error("Restaurant information is invalid.");
            }

            if (databaseProduct.available !== true) {
                throw new Error("A product is unavailable.");
            }

            const price = Number(databaseProduct.price);
            const quantity = Number(item.quantity);

            if (
                !Number.isFinite(price) ||
                price < 0 ||
                !Number.isInteger(quantity) ||
                quantity <= 0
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

        /* PREPARE DATABASE ITEMS */

        const orderItemsForDatabase = verifiedItems.map(item => ({
            id: item.id,
            quantity: item.quantity
        }));

        /* CREATE ORDER AND APPLY LOYALTY */

        const { data: orderData, error: orderError } =
            await supabaseClient.rpc(
                "create_order_with_loyalty",
                {
                    p_restaurant_id: currentRestaurantId,
                    p_customer_name: customer.name,
                    p_customer_phone: customer.phone,

                    p_customer_address:
                        orderType === "delivery"
                            ? customer.address
                            : null,

                    p_notes: customer.notes,
                    p_items: orderItemsForDatabase,

                    p_points_to_redeem: redeemingPoints
                        ? loyaltyPointsToRedeem
                        : 0,

                    p_pin: redeemingPoints
                        ? loyaltyVerifiedPin
                        : null,

                    p_order_type: orderType,

                    p_table_qr_token:
                        orderType === "dine_in"
                            ? TABLE_QR_TOKEN
                            : null
                }
            );

        if (orderError) {
            console.error("Order creation error:", orderError);

            throw new Error(
                "Could not create your order. Please try again."
            );
        }

        if (!orderData || orderData.success !== true) {
            const reason = orderData?.reason;

            if (reason === "insufficient_points") {
                throw new Error(
                    "You do not have enough loyalty points."
                );
            }

            if (reason === "invalid_discount") {
                throw new Error(
                    "The loyalty discount is invalid."
                );
            }

            if (reason === "invalid_table") {
                throw new Error(
                    "The table QR code is invalid."
                );
            }

            if (reason === "order_type_disabled") {
                throw new Error(
                    "This order method is currently disabled."
                );
            }

            throw new Error(
                "Order was not created. Please check your details and loyalty PIN."
            );
        }

        /* VERIFY RETURNED ORDER DATA */

        const orderId = orderData.order_id;
        const trackingToken = orderData.tracking_token;

        const orderTotal = Number(orderData.subtotal);
        const appliedDiscount = Number(orderData.discount) || 0;
        const appliedPoints = Number(orderData.points_redeemed) || 0;
        const finalTotal = Number(orderData.final_total);

        if (
            !orderId ||
            !trackingToken ||
            !Number.isFinite(orderTotal) ||
            !Number.isFinite(finalTotal)
        ) {
            throw new Error(
                "The order was created, but its confirmation data is invalid. Contact the restaurant."
            );
        }

        /* CREATE RECEIPT LINK */

        const receiptURL = createReceiptURL(trackingToken);

        /* CLEAR CART AFTER SUCCESSFUL ORDER */

        cart = [];
        saveCart();

        /* RESET LOYALTY STATE */

        loyaltyVerifiedPin = null;
        loyaltyVerifiedPhone = "";
        loyaltyAvailablePoints = 0;
        loyaltyPointsToRedeem = 0;
        loyaltyDiscountAmount = 0;

        closeModal("checkout-modal");

        if (appliedPoints > 0) {
            showToast(
                "Order saved! Loyalty discount applied successfully."
            );
        } else {
            showToast(
                "Order submitted successfully!"
            );
        }

        console.log("Order saved successfully:", {
            orderId,
            orderType,
            tableName: orderType === "dine_in"
                ? currentTableName
                : null,
            orderTotal,
            appliedDiscount,
            appliedPoints,
            finalTotal
        });

        /* SHOW ORDER CONFIRMATION */

        await showOrderConfirmation(orderId, receiptURL);

    } catch (error) {
        console.error("Submit order error:", error);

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

    /* CHECK LOYALTY POINTS */

    getElement("check-loyalty-points-button")?.addEventListener(
        "click",
        async () => {
            const phone = getElement("customer-phone")?.value.trim() || "";
            const pin = getElement("loyalty-pin")?.value.trim() || "";
            const message = getElement("loyalty-message");
            const controls = getElement("loyalty-redemption-controls");
            const checkButton = getElement("check-loyalty-points-button");

            loyaltyVerifiedPin = null;
            loyaltyAvailablePoints = 0;
            loyaltyPointsToRedeem = 0;
            loyaltyDiscountAmount = 0;

            if (controls) controls.hidden = true;

            if (!phone) {
                if (message) message.textContent = "Enter your phone number first.";
                return;
            }

            if (!/^\d{6}$/.test(pin)) {
                if (message) message.textContent = "Enter your 6-digit PIN.";
                return;
            }

            if (message) message.textContent = "Checking your points...";
            if (checkButton) checkButton.disabled = true;

            try {
                const points = await loadCustomerLoyaltyPoints(phone, pin);

                if (points === null) {
                    if (message) {
                        message.textContent =
                            "PIN incorrect, account unavailable, or temporarily locked.";
                    }
                    return;
                }

                loyaltyVerifiedPin = pin;
               loyaltyVerifiedPhone = phone;
                loyaltyAvailablePoints = points;

                const pointsDisplay =
                    getElement("loyalty-available-points");

                if (pointsDisplay) {
                    pointsDisplay.textContent = String(points);
                }

                if (controls) controls.hidden = false;

                if (message) {
                    message.textContent = "Your points were verified successfully.";
                }

            } catch (error) {
                console.error("Loyalty check error:", error);

                if (message) {
                    message.textContent = "Could not check your points. Try again.";
                }

            } finally {
                if (checkButton) checkButton.disabled = false;
            }
        }
    );
   
/* APPLY LOYALTY POINTS */

getElement("apply-loyalty-points-button")?.addEventListener(
    "click",
    () => {
        const message = getElement("loyalty-message");
        const pointsInput = getElement("loyalty-points-to-redeem");
        const discountPreview = getElement("loyalty-discount-preview");
        const checkoutTotal = getElement("checkout-total");

        const phone = getElement("customer-phone")?.value.trim() || "";

        if (
            !loyaltyVerifiedPin ||
            !loyaltyVerifiedPhone ||
            phone !== loyaltyVerifiedPhone
        ) {
            if (message) {
                message.textContent = "Please verify your phone and PIN again.";
            }
            return;
        }

        const points = Number(pointsInput?.value);
        const rewardPoints = Number(settings.loyaltyRewardPoints);
const rewardDiscount = Number(settings.loyaltyRewardDiscount);

        if (
            !Number.isInteger(points) ||
            points <= 0 ||
            points > loyaltyAvailablePoints
        ) {
            if (message) {
                message.textContent = "Enter a valid number of points.";
            }
            return;
        }

        if (
            !Number.isFinite(rewardPoints) ||
            !Number.isFinite(rewardDiscount) ||
            rewardPoints <= 0 ||
            rewardDiscount <= 0
        ) {
            if (message) {
                message.textContent = "Loyalty reward settings are invalid.";
            }
            return;
        }

        const discount = Number(
            (points * rewardDiscount / rewardPoints).toFixed(2)
        );

        const orderTotal = getCartTotal();

        if (discount <= 0 || discount >= orderTotal) {
            if (message) {
                message.textContent =
                    "The discount must be less than your order total.";
            }
            return;
        }

        loyaltyPointsToRedeem = points;
        loyaltyDiscountAmount = discount;

        if (discountPreview) {
            discountPreview.textContent = formatPrice(discount);
        }

        if (checkoutTotal) {
            checkoutTotal.textContent = formatPrice(orderTotal - discount);
        }

        if (message) {
            message.textContent =
                "Discount calculated successfully. Complete your order to apply it.";
        }
    }
);
   /* REMOVE LOYALTY DISCOUNT */

getElement("remove-loyalty-points-button")?.addEventListener(
    "click",
    () => {
        loyaltyPointsToRedeem = 0;
        loyaltyDiscountAmount = 0;

        const pointsInput = getElement("loyalty-points-to-redeem");
        const discountPreview = getElement("loyalty-discount-preview");
        const checkoutTotal = getElement("checkout-total");
        const message = getElement("loyalty-message");

        if (pointsInput) {
            pointsInput.value = "1";
        }

        if (discountPreview) {
            discountPreview.textContent = formatPrice(0);
        }

        if (checkoutTotal) {
            checkoutTotal.textContent = formatPrice(getCartTotal());
        }

        if (message) {
            message.textContent = "Loyalty discount removed.";
        }
    }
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

        const reviewsButton = event.target.closest("[data-open-reviews]");

        if (reviewsButton) {
            openProductReviews(reviewsButton.dataset.openReviews);
            return;
        }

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

                if (modal.id === "product-reviews-modal") {
                    activeReviewProductId = null;
                }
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

                if (activeReviewProductId) {
                    renderReviewModalContentAfterLanguageChange();
                }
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

/* VERIFY TABLE QR */

if (TABLE_QR_TOKEN) {
    try {
        const { data: tableData, error: tableError } =
            await supabaseClient.rpc(
                "get_public_restaurant_table",
                {
                    p_restaurant_slug: currentRestaurantSlug,
                    p_qr_token: TABLE_QR_TOKEN
                }
            );

        if (tableError) {
            throw tableError;
        }

        if (!tableData || tableData.success !== true) {
            currentTableName = "";
            currentTableVerified = false;

            showToast("This table QR code is invalid or inactive.");
            return;
        }

        currentTableName = String(tableData.table_name || "");
        currentTableVerified = Boolean(currentTableName);

        if (!currentTableVerified) {
            showToast("Could not verify this table.");
            return;
        }

        console.log("TABLE QR VERIFIED:", currentTableName);

    } catch (error) {
        console.error("Table QR verification error:", error);

        currentTableName = "";
        currentTableVerified = false;

        showToast("Could not verify the table QR code.");
        return;
    }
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
