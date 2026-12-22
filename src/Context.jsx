import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_COURIERS,
  INITIAL_ORDERS,
  DEFAULT_SETTINGS,
  PROMO_CODES,
  TRANSLATIONS,
} from './data.js';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  lang: 'evos_lang_v1',
  theme: 'evos_theme_v1',
  settings: 'evos_settings_v1',
  categories: 'evos_categories_v1',
  products: 'evos_products_v1',
  couriers: 'evos_couriers_v1',
  orders: 'evos_orders_v1',
  cart: 'evos_cart_v1',
  favorites: 'evos_favorites_v1',
  promo: 'evos_promo_v1',
  user: 'evos_user_v1',
  adminAuth: 'evos_admin_auth_v1',
  courierAuth: 'evos_courier_auth_v1',
};

// Backend-ready API adapter placeholder
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || '',
  mode: import.meta.env.VITE_API_URL ? 'remote' : 'local',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(() => readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS));
  const [lang, setLang] = useState(() => readStorage(STORAGE_KEYS.lang, DEFAULT_SETTINGS.defaultLang));
  const [theme, setTheme] = useState(() => readStorage(STORAGE_KEYS.theme, DEFAULT_SETTINGS.defaultTheme));
  const [categories, setCategories] = useState(() => readStorage(STORAGE_KEYS.categories, INITIAL_CATEGORIES));
  const [products, setProducts] = useState(() => readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS));
  const [couriers, setCouriers] = useState(() => readStorage(STORAGE_KEYS.couriers, INITIAL_COURIERS));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [favorites, setFavorites] = useState(() => readStorage(STORAGE_KEYS.favorites, []));
  const [appliedPromo, setAppliedPromo] = useState(() => readStorage(STORAGE_KEYS.promo, null));
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.user, null));
  const [isAdminAuth, setIsAdminAuth] = useState(() => readStorage(STORAGE_KEYS.adminAuth, false));
  const [courierIdAuth, setCourierIdAuth] = useState(() => readStorage(STORAGE_KEYS.courierAuth, null));
  const [toasts, setToasts] = useState([]);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.ru, [lang]);

  // Persist to LocalStorage
  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.lang, lang), [lang]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.theme, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  useEffect(() => writeStorage(STORAGE_KEYS.categories, categories), [categories]);
  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.couriers, couriers), [couriers]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.favorites, favorites), [favorites]);
  useEffect(() => writeStorage(STORAGE_KEYS.promo, appliedPromo), [appliedPromo]);
  useEffect(() => writeStorage(STORAGE_KEYS.user, user), [user]);
  useEffect(() => writeStorage(STORAGE_KEYS.adminAuth, isAdminAuth), [isAdminAuth]);
  useEffect(() => writeStorage(STORAGE_KEYS.courierAuth, courierIdAuth), [courierIdAuth]);

  // Keep synced across browser tabs (Admin <-> Customer <-> Courier)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEYS.orders && e.newValue) setOrders(JSON.parse(e.newValue));
      if (e.key === STORAGE_KEYS.couriers && e.newValue) setCouriers(JSON.parse(e.newValue));
      if (e.key === STORAGE_KEYS.products && e.newValue) setProducts(JSON.parse(e.newValue));
      if (e.key === STORAGE_KEYS.categories && e.newValue) setCategories(JSON.parse(e.newValue));
      if (e.key === STORAGE_KEYS.settings && e.newValue) setSettings(JSON.parse(e.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => removeToast(id), 3200);
    },
    [removeToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const getText = useCallback(
    (value) => {
      if (!value) return '';
      if (typeof value === 'string') return value;
      return value[lang] || value.ru || value.uz || value.en || '';
    },
    [lang]
  );

  // Cart helpers
  const buildCartKey = (productId, extras = []) => {
    const extraIds = extras.map((e) => e.id).sort().join(',');
    return `${productId}__${extraIds}`;
  };

  const addToCart = useCallback(
    (product, quantity = 1, extras = []) => {
      const key = buildCartKey(product.id, extras);
      const extrasTotal = extras.reduce((sum, ex) => sum + Number(ex.price || 0), 0);
      const unitPrice = Number(product.price) + extrasTotal;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.image,
            basePrice: Number(product.price),
            extras,
            price: unitPrice,
            quantity,
          },
        ];
      });
      addToast(`${getText(product.name)} — ${t.toasts.addedToCart}`, 'success');
    },
    [addToast, getText, t.toasts.addedToCart]
  );

  const updateCartQuantity = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      addToast(t.toasts.removedFromCart, 'info');
    },
    [addToast, t.toasts.removedFromCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const cartDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (cartSubtotal < appliedPromo.minAmount) return 0;
    if (appliedPromo.discountPercent) {
      return Math.round((cartSubtotal * appliedPromo.discountPercent) / 100);
    }
    return appliedPromo.discountAmount || 0;
  }, [appliedPromo, cartSubtotal]);

  const deliveryFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal - cartDiscount >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  }, [cartSubtotal, cartDiscount, settings.deliveryFee, settings.freeDeliveryThreshold]);

  const cartTotal = useMemo(
    () => Math.max(0, cartSubtotal - cartDiscount + deliveryFee),
    [cartSubtotal, cartDiscount, deliveryFee]
  );

  const applyPromoCode = useCallback(
    (rawCode) => {
      const code = String(rawCode || '').trim().toUpperCase();
      const found = PROMO_CODES.find((p) => p.code === code);
      if (!found || cartSubtotal < found.minAmount) {
        addToast(t.toasts.promoInvalid, 'error');
        return false;
      }
      setAppliedPromo(found);
      addToast(`${t.toasts.promoApplied}: ${found.code}`, 'success');
      return true;
    },
    [addToast, cartSubtotal, t.toasts.promoApplied, t.toasts.promoInvalid]
  );

  const removePromoCode = useCallback(() => setAppliedPromo(null), []);

  // Favorites
  const toggleFavorite = useCallback(
    (productId) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        addToast(exists ? t.toasts.favRemoved : t.toasts.favAdded, exists ? 'info' : 'success');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [addToast, t.toasts.favAdded, t.toasts.favRemoved]
  );

  // Orders lifecycle
  const generateOrderId = useCallback(() => {
    const nums = orders
      .map((o) => parseInt(String(o.id).replace(/\D/g, ''), 10))
      .filter((n) => !Number.isNaN(n));
    const maxNum = nums.length ? Math.max(...nums) : 1000;
    return `EV-${maxNum + 1}`;
  }, [orders]);

  const createOrder = useCallback(
    ({ customer, address, paymentMethod }) => {
      const newOrder = {
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        customer,
        address,
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          extras: item.extras || [],
        })),
        subtotal: cartSubtotal,
        discount: cartDiscount,
        deliveryFee,
        total: cartTotal,
        promoCode: appliedPromo?.code || '',
        status: 'new',
        courierId: null,
        coords: {
          x: 20 + ((orders.length * 19) % 60),
          y: 20 + ((orders.length * 23) % 58),
        },
      };

      setOrders((prev) => [newOrder, ...prev]);
      clearCart();
      addToast(`${t.toasts.orderCreated} #${newOrder.id}`, 'success');
      return newOrder;
    },
    [
      addToast,
      appliedPromo,
      cart,
      cartDiscount,
      cartSubtotal,
      cartTotal,
      clearCart,
      deliveryFee,
      generateOrderId,
      orders.length,
      t.toasts.orderCreated,
    ]
  );

  const repeatOrder = useCallback(
    (order) => {
      setCart((prev) => {
        const next = [...prev];
        order.items.forEach((orderItem) => {
          const key = buildCartKey(orderItem.productId, orderItem.extras || []);
          const existing = next.find((item) => item.key === key);
          if (existing) {
            existing.quantity += orderItem.quantity;
          } else {
            next.push({
              key,
              productId: orderItem.productId,
              name: orderItem.name,
              image: orderItem.image,
              basePrice: orderItem.price,
              extras: orderItem.extras || [],
              price: orderItem.price,
              quantity: orderItem.quantity,
            });
          }
        });
        return next;
      });
      addToast(t.toasts.repeated, 'success');
    },
    [addToast, t.toasts.repeated]
  );

  const assignCourier = useCallback(
    (orderId, courierId) => {
      const targetCourier = couriers.find((c) => c.id === courierId);
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetCourier || !targetOrder) return false;
      if (targetCourier.status !== 'free') return false;

      const previousCourierId = targetOrder.courierId;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, courierId, status: 'courier_assigned' } : o
        )
      );

      setCouriers((prev) =>
        prev.map((c) => {
          if (previousCourierId && c.id === previousCourierId && previousCourierId !== courierId) {
            return { ...c, status: 'free', currentOrderId: null };
          }
          if (c.id === courierId) {
            return { ...c, status: 'busy', currentOrderId: orderId };
          }
          return c;
        })
      );

      addToast(`${t.toasts.courierAssigned}: ${targetCourier.firstName}`, 'success');
      return true;
    },
    [addToast, couriers, orders, t.toasts.courierAssigned]
  );

  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );

      if (targetOrder.courierId && (newStatus === 'delivered' || newStatus === 'cancelled')) {
        setCouriers((prev) =>
          prev.map((c) => {
            if (c.id !== targetOrder.courierId) return c;
            return {
              ...c,
              status: c.status === 'inactive' ? 'inactive' : 'free',
              currentOrderId: null,
              deliveredCount:
                newStatus === 'delivered' && targetOrder.status !== 'delivered'
                  ? c.deliveredCount + 1
                  : c.deliveredCount,
            };
          })
        );
      }

      addToast(t.toasts.statusUpdated, 'success');
    },
    [addToast, orders, t.toasts.statusUpdated]
  );

  // Admin CRUD: Products
  const saveProduct = useCallback(
    (productData) => {
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === productData.id);
        if (exists) {
          return prev.map((p) => (p.id === productData.id ? { ...p, ...productData } : p));
        }
        return [{ ...productData, id: `p${Date.now()}` }, ...prev];
      });
      addToast(t.toasts.saved, 'success');
    },
    [addToast, t.toasts.saved]
  );

  const deleteProduct = useCallback(
    (productId) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      addToast(t.toasts.deleted, 'info');
    },
    [addToast, t.toasts.deleted]
  );

  // Admin CRUD: Categories
  const saveCategory = useCallback(
    (catData) => {
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === catData.id);
        if (exists) {
          return prev.map((c) => (c.id === catData.id ? { ...c, ...catData } : c));
        }
        const slug =
          catData.id?.trim() ||
          `cat-${Date.now()}`;
        return [...prev, { ...catData, id: slug }];
      });
      addToast(t.toasts.saved, 'success');
    },
    [addToast, t.toasts.saved]
  );

  const deleteCategory = useCallback(
    (catId) => {
      setCategories((prev) => prev.filter((c) => c.id !== catId));
      addToast(t.toasts.deleted, 'info');
    },
    [addToast, t.toasts.deleted]
  );

  // Admin CRUD: Couriers
  const saveCourier = useCallback(
    (courierData) => {
      setCouriers((prev) => {
        const exists = prev.some((c) => c.id === courierData.id);
        if (exists) {
          return prev.map((c) => (c.id === courierData.id ? { ...c, ...courierData } : c));
        }
        const newId = `CR-${100 + prev.length + 1}`;
        return [
          ...prev,
          {
            ...courierData,
            id: newId,
            deliveredCount: 0,
            currentOrderId: null,
            pin: courierData.pin || String(1000 + prev.length + 1),
            coords: { x: 48, y: 46 },
          },
        ];
      });
      addToast(t.toasts.saved, 'success');
    },
    [addToast, t.toasts.saved]
  );

  const deleteCourier = useCallback(
    (courierId) => {
      setCouriers((prev) => prev.filter((c) => c.id !== courierId));
      addToast(t.toasts.deleted, 'info');
    },
    [addToast, t.toasts.deleted]
  );

  const toggleCourierActive = useCallback(
    (courierId) => {
      setCouriers((prev) =>
        prev.map((c) => {
          if (c.id !== courierId) return c;
          if (c.status === 'busy') return c;
          return { ...c, status: c.status === 'inactive' ? 'free' : 'inactive' };
        })
      );
      addToast(t.toasts.saved, 'success');
    },
    [addToast, t.toasts.saved]
  );

  // Settings
  const updateSettings = useCallback(
    (partial) => {
      setSettings((prev) => ({ ...prev, ...partial }));
      addToast(t.admin.settingsSaved, 'success');
    },
    [addToast, t.admin.settingsSaved]
  );

  // Auth
  const loginUser = useCallback((name, phone) => {
    setUser({ name: name.trim(), phone: phone.trim() });
    setLoginModalOpen(false);
  }, []);

  const logoutUser = useCallback(() => setUser(null), []);

  const loginAdmin = useCallback(
    (pin) => {
      if (pin === settings.adminPin) {
        setIsAdminAuth(true);
        return true;
      }
      return false;
    },
    [settings.adminPin]
  );

  const logoutAdmin = useCallback(() => setIsAdminAuth(false), []);

  const loginCourier = useCallback(
    (courierId, pin) => {
      const found = couriers.find((c) => c.id === courierId && c.pin === pin);
      if (found) {
        setCourierIdAuth(found.id);
        return true;
      }
      return false;
    },
    [couriers]
  );

  const logoutCourier = useCallback(() => setCourierIdAuth(null), []);

  const activeCourier = useMemo(
    () => couriers.find((c) => c.id === courierIdAuth) || null,
    [couriers, courierIdAuth]
  );

  const value = {
    lang,
    setLang,
    theme,
    toggleTheme,
    setTheme,
    t,
    getText,
    settings,
    updateSettings,
    categories,
    saveCategory,
    deleteCategory,
    products,
    saveProduct,
    deleteProduct,
    couriers,
    saveCourier,
    deleteCourier,
    toggleCourierActive,
    orders,
    createOrder,
    updateOrderStatus,
    assignCourier,
    repeatOrder,
    cart,
    cartCount,
    cartSubtotal,
    cartDiscount,
    deliveryFee,
    cartTotal,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    favorites,
    toggleFavorite,
    user,
    loginUser,
    logoutUser,
    loginModalOpen,
    setLoginModalOpen,
    isAdminAuth,
    loginAdmin,
    logoutAdmin,
    activeCourier,
    loginCourier,
    logoutCourier,
    toasts,
    addToast,
    removeToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
