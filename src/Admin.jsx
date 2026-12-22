import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingBag,
  MapPin,
  Bike,
  UtensilsCrossed,
  FolderTree,
  Users,
  Settings as SettingsIcon,
  LogOut,
  Menu as MenuIcon,
  X,
  Sun,
  Moon,
  Plus,
  Edit3,
  Trash2,
  Phone,
  CheckCircle2,
  Clock,
  TrendingUp,
  Search,
  UserCheck,
  Power,
  Home,
} from 'lucide-react';
import { useApp } from './Context.jsx';
import { ORDER_STATUSES, COURIER_TRANSPORTS, formatPrice } from './data.js';

export default function Admin({ initialTab = 'dashboard' }) {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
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
    updateOrderStatus,
    assignCourier,
    isAdminAuth,
    loginAdmin,
    logoutAdmin,
  } = useApp();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Admin Login
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [deliverySearch, setDeliverySearch] = useState('');
  const [courierStatusFilter, setCourierStatusFilter] = useState('all');
  const [courierTransportFilter, setCourierTransportFilter] = useState('all');
  const [modalCourierFilter, setModalCourierFilter] = useState('free');

  // Modals
  const [assignModalOrder, setAssignModalOrder] = useState(null);
  const [productModal, setProductModal] = useState(null);
  const [categoryModal, setCategoryModal] = useState(null);
  const [courierModal, setCourierModal] = useState(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(settings);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    if (tab === 'delivery') {
      navigate('/admin/delivery', { replace: true });
    } else if (window.location.pathname === '/admin/delivery') {
      navigate('/admin', { replace: true });
    }
  };

  // KPI Metrics
  const kpis = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const newCount = orders.filter((o) => o.status === 'new').length;
    const inDeliveryCount = orders.filter((o) =>
      ['courier_assigned', 'picked_up', 'on_the_way'].includes(o.status)
    ).length;
    const completedCount = orders.filter((o) => o.status === 'delivered').length;
    const activeCouriers = couriers.filter((c) => c.status !== 'inactive').length;
    return {
      revenue,
      total: orders.length,
      newCount,
      inDeliveryCount,
      completedCount,
      activeCouriers,
    };
  }, [orders, couriers]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Filtered Couriers
  const filteredCouriers = useMemo(() => {
    return couriers.filter((c) => {
      const matchStatus = courierStatusFilter === 'all' || c.status === courierStatusFilter;
      const matchTransport = courierTransportFilter === 'all' || c.transport === courierTransportFilter;
      return matchStatus && matchTransport;
    });
  }, [couriers, courierStatusFilter, courierTransportFilter]);

  // Active Deliveries
  const activeDeliveries = useMemo(() => {
    const q = deliverySearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (o.status === 'delivered' || o.status === 'cancelled') return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        `${o.address.district} ${o.address.street}`.toLowerCase().includes(q)
      );
    });
  }, [orders, deliverySearch]);

  // Aggregated Customers
  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      const phone = order.customer.phone;
      const existing = map.get(phone) || {
        name: order.customer.name,
        phone,
        ordersCount: 0,
        totalSpent: 0,
        lastOrderDate: order.createdAt,
      };
      existing.ordersCount += 1;
      if (order.status !== 'cancelled') existing.totalSpent += Number(order.total || 0);
      if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = order.createdAt;
      }
      map.set(phone, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  // Sales chart data
  const salesBars = [
    { day: 'Пн', val: 420000 },
    { day: 'Вт', val: 580000 },
    { day: 'Ср', val: 510000 },
    { day: 'Чт', val: 760000 },
    { day: 'Пт', val: 920000 },
    { day: 'Сб', val: 1120000 },
    { day: 'Вс', val: Math.max(640000, kpis.revenue) },
  ];
  const maxSales = Math.max(...salesBars.map((b) => b.val), 1);

  if (!isAdminAuth) {
    const handleAdminLogin = (e) => {
      e.preventDefault();
      const ok = loginAdmin(pinInput);
      if (!ok) {
        setLoginError(t.admin.wrongPin);
      } else {
        setLoginError('');
      }
    };

    return (
      <div className="panel-auth-screen">
        <div className="panel-auth-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <Link to="/" className="evos-logo">
              <span className="evos-logo-mark">E</span>
              <span>EVOS</span>
            </Link>
            <button type="button" className="icon-btn" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 6 }}>
            {t.admin.loginTitle}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
            {t.admin.loginSubtitle}
          </p>
          <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <input
                type="password"
                className="input"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder={t.admin.passwordPlaceholder}
                autoFocus
              />
            </div>
            {loginError && (
              <p style={{ color: 'var(--danger)', fontSize: '0.86rem', marginBottom: 12 }}>
                {loginError}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-block btn-lg">
              {t.admin.loginBtn}
            </button>
          </form>
          <Link to="/" className="btn btn-secondary btn-block" style={{ marginTop: 10 }}>
            <Home size={16} /> {t.admin.backToSite}
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { key: 'dashboard', label: t.admin.tabs.dashboard, icon: LayoutDashboard },
    { key: 'orders', label: t.admin.tabs.orders, icon: ShoppingBag, badge: kpis.newCount },
    { key: 'delivery', label: t.admin.tabs.delivery, icon: MapPin },
    { key: 'couriers', label: t.admin.tabs.couriers, icon: Bike },
    { key: 'products', label: t.admin.tabs.products, icon: UtensilsCrossed },
    { key: 'categories', label: t.admin.tabs.categories, icon: FolderTree },
    { key: 'customers', label: t.admin.tabs.customers, icon: Users },
    { key: 'settings', label: t.admin.tabs.settings, icon: SettingsIcon },
  ];

  const handleSaveProduct = (e) => {
    e.preventDefault();
    saveProduct({
      ...productModal,
      price: Number(productModal.price) || 0,
    });
    setProductModal(null);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    saveCategory(categoryModal);
    setCategoryModal(null);
  };

  const handleSaveCourier = (e) => {
    e.preventDefault();
    saveCourier(courierModal);
    setCourierModal(null);
  };

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div className="drawer-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, padding: '0 6px' }}>
          <Link to="/" className="evos-logo">
            <span className="evos-logo-mark">E</span>
            <span>EVOS</span>
          </Link>
          <button
            type="button"
            className="icon-btn admin-mobile-burger"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`admin-nav-btn ${activeTab === item.key ? 'active' : ''}`}
                onClick={() => handleTabChange(item.key)}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className="badge badge-danger"
                    style={{ padding: '2px 7px', fontSize: '0.72rem' }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <Link to="/" className="btn btn-secondary btn-sm btn-block">
            <Home size={15} /> {t.admin.backToSite}
          </Link>
          <button type="button" className="btn btn-danger-soft btn-sm btn-block" onClick={logoutAdmin}>
            <LogOut size={15} /> {t.nav.logout}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-content">
        <div className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="icon-btn admin-mobile-burger"
              onClick={() => setSidebarOpen(true)}
            >
              <MenuIcon size={20} />
            </button>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
              {t.admin.tabs[activeTab]}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="lang-switcher">
              {['ru', 'uz', 'en'].map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`lang-btn ${lang === code ? 'active' : ''}`}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>

        {/* ================= DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-icon"><TrendingUp size={22} /></div>
                <div>
                  <div className="kpi-value">{formatPrice(kpis.revenue, lang)}</div>
                  <div className="kpi-label">{t.admin.kpi.revenue}</div>
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><ShoppingBag size={22} /></div>
                <div>
                  <div className="kpi-value">{kpis.total}</div>
                  <div className="kpi-label">{t.admin.kpi.totalOrders}</div>
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><Clock size={22} /></div>
                <div>
                  <div className="kpi-value">{kpis.newCount}</div>
                  <div className="kpi-label">{t.admin.kpi.newOrders}</div>
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><Bike size={22} /></div>
                <div>
                  <div className="kpi-value">{kpis.inDeliveryCount}</div>
                  <div className="kpi-label">{t.admin.kpi.inDelivery}</div>
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><CheckCircle2 size={22} /></div>
                <div>
                  <div className="kpi-value">{kpis.completedCount}</div>
                  <div className="kpi-label">{t.admin.kpi.completed}</div>
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><Users size={22} /></div>
                <div>
                  <div className="kpi-value">{kpis.activeCouriers}</div>
                  <div className="kpi-label">{t.admin.kpi.activeCouriers}</div>
                </div>
              </div>
            </div>

            <div className="two-col-layout">
              <div className="surface-card">
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 14 }}>
                  {t.admin.salesChart}
                </h2>
                <div className="chart-bars">
                  {salesBars.map((bar) => (
                    <div key={bar.day} className="chart-col">
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        {Math.round(bar.val / 1000)}k
                      </span>
                      <div
                        className="chart-bar"
                        style={{ height: `${Math.max(12, Math.round((bar.val / maxSales) * 130))}px` }}
                      />
                      <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{bar.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface-card">
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 14 }}>
                  {t.admin.recentOrders}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        paddingBottom: 10,
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700 }}>#{order.id} · {order.customer.name}</div>
                        <span className={`badge status-${order.status}`} style={{ marginTop: 4 }}>
                          {t.status[order.status]}
                        </span>
                      </div>
                      <strong>{formatPrice(order.total, lang)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= ORDERS ================= */}
        {activeTab === 'orders' && (
          <div>
            <div className="menu-toolbar">
              <div className="search-wrap">
                <Search size={18} className="search-icon" />
                <input
                  className="input search-input"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder={t.admin.searchOrders}
                />
              </div>
              <select
                className="select sort-select"
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
              >
                <option value="all">{t.admin.filterAll}</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>{t.status[st]}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filteredOrders.map((order) => {
                const assignedCourier = couriers.find((c) => c.id === order.courierId);
                return (
                  <div key={order.id} className="surface-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '1.1rem' }}>#{order.id}</strong>
                          <span className={`badge status-${order.status}`}>{t.status[order.status]}</span>
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                          {order.customer.name} · {order.customer.phone}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          <MapPin size={13} style={{ verticalAlign: '-2px' }} /> {order.address.district}, {order.address.street} {order.address.house}
                        </div>
                      </div>
                      <strong style={{ fontSize: '1.1rem', color: 'var(--brand)' }}>
                        {formatPrice(order.total, lang)}
                      </strong>
                    </div>

                    <div style={{ fontSize: '0.86rem', marginBottom: 12, color: 'var(--text-secondary)' }}>
                      {order.items.map((it) => `${it.quantity}× ${getText(it.name)}`).join(', ')}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <select
                        className="select"
                        style={{ width: 'auto', minWidth: 190 }}
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>{t.status[st]}</option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={order.status === 'delivered' || order.status === 'cancelled'}
                        onClick={() => {
                          setModalCourierFilter('free');
                          setAssignModalOrder(order);
                        }}
                      >
                        <UserCheck size={15} />
                        {assignedCourier ? t.admin.changeCourier : t.admin.assignCourier}
                      </button>

                      {assignedCourier && (
                        <span className="badge badge-brand">
                          <Bike size={13} /> {assignedCourier.firstName} {assignedCourier.lastName}
                        </span>
                      )}

                      {order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => updateOrderStatus(order.id, 'cancelled')}
                        >
                          {t.status.cancelled}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= DELIVERY MANAGEMENT ================= */}
        {activeTab === 'delivery' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="surface-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{t.admin.deliveryMap}</h2>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span className="badge badge-brand"><Bike size={12} /> {t.admin.tabs.couriers}</span>
                  <span className="badge badge-danger"><MapPin size={12} /> {t.admin.tabs.orders}</span>
                </div>
              </div>
              <div className="delivery-map-box">
                <div className="map-road" style={{ top: '34%', left: 0, right: 0, height: 10 }} />
                <div className="map-road" style={{ top: '68%', left: 0, right: 0, height: 8 }} />
                <div className="map-road" style={{ left: '38%', top: 0, bottom: 0, width: 10 }} />
                <div className="map-road" style={{ left: '70%', top: 0, bottom: 0, width: 8 }} />

                <div className="map-pin map-pin-hub" style={{ left: '50%', top: '50%' }}>
                  EVOS HUB
                </div>

                {activeDeliveries.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    className="map-pin map-pin-order"
                    style={{ left: `${order.coords?.x || 40}%`, top: `${order.coords?.y || 40}%` }}
                    onClick={() => {
                      setModalCourierFilter('free');
                      setAssignModalOrder(order);
                    }}
                  >
                    <MapPin size={12} /> #{order.id}
                  </button>
                ))}

                {couriers
                  .filter((c) => c.status !== 'inactive')
                  .map((c) => (
                    <div
                      key={c.id}
                      className="map-pin map-pin-courier"
                      style={{ left: `${c.coords?.x || 55}%`, top: `${c.coords?.y || 55}%` }}
                    >
                      <Bike size={12} /> {c.firstName}
                    </div>
                  ))}
              </div>
            </div>

            <div className="search-wrap">
              <Search size={18} className="search-icon" />
              <input
                className="input search-input"
                value={deliverySearch}
                onChange={(e) => setDeliverySearch(e.target.value)}
                placeholder={t.admin.searchOrders}
              />
            </div>

            <div className="cards-grid-3">
              {activeDeliveries.map((order) => {
                const courier = couriers.find((c) => c.id === order.courierId);
                return (
                  <div key={order.id} className="courier-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>#{order.id}</strong>
                      <span className={`badge status-${order.status}`}>{t.status[order.status]}</span>
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      <div><strong>{order.customer.name}</strong></div>
                      <div>{order.address.district}, {order.address.street} {order.address.house}</div>
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                      {courier
                        ? `${courier.firstName} ${courier.lastName}`
                        : t.orders.waitingCourier}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm btn-block"
                      onClick={() => {
                        setModalCourierFilter('free');
                        setAssignModalOrder(order);
                      }}
                    >
                      <UserCheck size={14} /> {courier ? t.admin.changeCourier : t.admin.assignCourier}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= COURIERS ================= */}
        {activeTab === 'couriers' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <div className="category-pills" style={{ paddingBottom: 0 }}>
                <button
                  type="button"
                  className={`category-pill ${courierStatusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCourierStatusFilter('all')}
                >
                  Все ({couriers.length})
                </button>
                <button
                  type="button"
                  className={`category-pill ${courierStatusFilter === 'free' ? 'active' : ''}`}
                  onClick={() => setCourierStatusFilter('free')}
                >
                  Свободны ({couriers.filter((c) => c.status === 'free').length})
                </button>
                <button
                  type="button"
                  className={`category-pill ${courierStatusFilter === 'busy' ? 'active' : ''}`}
                  onClick={() => setCourierStatusFilter('busy')}
                >
                  Заняты ({couriers.filter((c) => c.status === 'busy').length})
                </button>
                <button
                  type="button"
                  className={`category-pill ${courierStatusFilter === 'inactive' ? 'active' : ''}`}
                  onClick={() => setCourierStatusFilter('inactive')}
                >
                  Не на смене ({couriers.filter((c) => c.status === 'inactive').length})
                </button>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <select
                  className="select"
                  style={{ width: 'auto', minWidth: 160 }}
                  value={courierTransportFilter}
                  onChange={(e) => setCourierTransportFilter(e.target.value)}
                >
                  <option value="all">Весь транспорт</option>
                  {COURIER_TRANSPORTS.map((tr) => (
                    <option key={tr} value={tr}>{t.transport[tr]}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setCourierModal({
                      firstName: '',
                      lastName: '',
                      phone: '+998 ',
                      transport: 'car',
                      status: 'free',
                      pin: '',
                      zone: 'Мирабадский р-н',
                      shiftHours: '09:00 – 21:00',
                      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
                    })
                  }
                >
                  <Plus size={16} /> {t.admin.addCourier}
                </button>
              </div>
            </div>

            <div className="cards-grid-3">
              {filteredCouriers.map((courier) => {
                const currentOrder = orders.find((o) => o.id === courier.currentOrderId);
                return (
                  <div key={courier.id} className="courier-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={courier.photo} alt={courier.firstName} className="courier-avatar" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800 }}>
                          {courier.firstName} {courier.lastName}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {courier.id} · PIN: {courier.pin}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span
                        className={`badge ${
                          courier.status === 'free'
                            ? 'badge-brand'
                            : courier.status === 'busy'
                            ? 'badge-warning'
                            : 'badge-neutral'
                        }`}
                      >
                        {t.courierStatus[courier.status]}
                      </span>
                      <span className="badge badge-info">{t.transport[courier.transport]}</span>
                    </div>

                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Phone size={13} /> {courier.phone}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={13} /> Смена: <strong>{courier.shiftHours || '09:00 – 21:00'}</strong>
                      </div>
                      <div style={{ color: courier.status === 'free' ? 'var(--brand)' : 'var(--text-secondary)', fontWeight: 700 }}>
                        {courier.availableText ? getText(courier.availableText) : t.courierStatus[courier.status]}
                      </div>
                      {courier.zone && (
                        <div>Зона: <strong>{courier.zone}</strong></div>
                      )}
                      <div>
                        {t.admin.deliveredCount}: <strong>{courier.deliveredCount}</strong>
                      </div>
                    </div>

                    {currentOrder && (
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--warning-soft)',
                          fontSize: '0.82rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        <div style={{ fontWeight: 800 }}>
                          Везёт #{currentOrder.id} · {t.status[currentOrder.status]}
                        </div>
                        <div>
                          <strong>Что:</strong>{' '}
                          {currentOrder.items.map((it) => `${it.quantity}× ${getText(it.name)}`).join(', ')}
                        </div>
                        <div>
                          <strong>Куда:</strong>{' '}
                          {currentOrder.address.district}, {currentOrder.address.street} {currentOrder.address.house}
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setCourierModal({ ...courier })}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ flex: 1 }}
                        disabled={courier.status === 'busy'}
                        onClick={() => toggleCourierActive(courier.id)}
                      >
                        <Power size={14} />
                        {courier.status === 'inactive' ? t.admin.activate : t.admin.deactivate}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        disabled={courier.status === 'busy'}
                        onClick={() => deleteCourier(courier.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= PRODUCTS ================= */}
        {activeTab === 'products' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setProductModal({
                    categoryId: categories[0]?.id || 'burgers',
                    name: { ru: '', uz: '', en: '' },
                    description: { ru: '', uz: '', en: '' },
                    price: 35000,
                    weight: '250 г',
                    calories: '500 ккал',
                    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
                    available: true,
                    isPopular: false,
                    isNew: true,
                    isPromo: false,
                    isRecommended: false,
                    extras: [],
                  })
                }
              >
                <Plus size={16} /> {t.admin.addProduct}
              </button>
            </div>

            <div className="surface-card table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Фото</th>
                    <th>Название</th>
                    <th>Категория</th>
                    <th>Цена</th>
                    <th>Статус</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const cat = categories.find((c) => c.id === product.categoryId);
                    return (
                      <tr key={product.id}>
                        <td>
                          <img
                            src={product.image}
                            alt={getText(product.name)}
                            style={{ width: 54, height: 42, objectFit: 'cover', borderRadius: 8 }}
                          />
                        </td>
                        <td style={{ fontWeight: 700 }}>{getText(product.name)}</td>
                        <td>{cat ? getText(cat.name) : product.categoryId}</td>
                        <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {formatPrice(product.price, lang)}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`badge ${product.available ? 'badge-brand' : 'badge-neutral'}`}
                            onClick={() => saveProduct({ ...product, available: !product.available })}
                          >
                            {product.available ? t.admin.available : t.admin.unavailable}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 34, height: 34 }}
                              onClick={() => setProductModal({ ...product })}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ width: 34, height: 34, color: 'var(--danger)' }}
                              onClick={() => deleteProduct(product.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= CATEGORIES ================= */}
        {activeTab === 'categories' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setCategoryModal({
                    id: '',
                    name: { ru: '', uz: '', en: '' },
                    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
                  })
                }
              >
                <Plus size={16} /> {t.admin.addCategory}
              </button>
            </div>

            <div className="cards-grid-3">
              {categories.map((cat) => (
                <div key={cat.id} className="courier-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img src={cat.image} alt={getText(cat.name)} className="courier-avatar" />
                    <div>
                      <div style={{ fontWeight: 800 }}>{getText(cat.name)}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {products.filter((p) => p.categoryId === cat.id).length} позиций
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => setCategoryModal({ ...cat })}
                    >
                      <Edit3 size={14} /> {t.admin.edit}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-soft btn-sm"
                      onClick={() => deleteCategory(cat.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= CUSTOMERS ================= */}
        {activeTab === 'customers' && (
          <div className="surface-card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.checkout.name}</th>
                  <th>{t.checkout.phone}</th>
                  <th>{t.admin.kpi.totalOrders}</th>
                  <th>{t.admin.kpi.revenue}</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.phone}>
                    <td style={{ fontWeight: 700 }}>{c.name}</td>
                    <td>{c.phone}</td>
                    <td><span className="badge badge-brand">{c.ordersCount}</span></td>
                    <td style={{ fontWeight: 700 }}>{formatPrice(c.totalSpent, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ================= SETTINGS ================= */}
        {activeTab === 'settings' && (
          <form
            className="surface-card"
            style={{ maxWidth: 680 }}
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings({
                ...settingsForm,
                deliveryFee: Number(settingsForm.deliveryFee) || 0,
                freeDeliveryThreshold: Number(settingsForm.freeDeliveryThreshold) || 0,
              });
            }}
          >
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Название сайта</label>
                <input
                  className="input"
                  value={settingsForm.siteName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Телефон</label>
                <input
                  className="input"
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Адрес</label>
              <input
                className="input"
                value={settingsForm.address}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Стоимость доставки (UZS)</label>
                <input
                  type="number"
                  className="input"
                  value={settingsForm.deliveryFee}
                  onChange={(e) => setSettingsForm({ ...settingsForm, deliveryFee: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Бесплатная доставка от (UZS)</label>
                <input
                  type="number"
                  className="input"
                  value={settingsForm.freeDeliveryThreshold}
                  onChange={(e) => setSettingsForm({ ...settingsForm, freeDeliveryThreshold: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Время работы</label>
                <input
                  className="input"
                  value={settingsForm.workingHours}
                  onChange={(e) => setSettingsForm({ ...settingsForm, workingHours: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Пароль администратора</label>
                <input
                  className="input"
                  value={settingsForm.adminPin}
                  onChange={(e) => setSettingsForm({ ...settingsForm, adminPin: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg">
              {t.admin.save}
            </button>
          </form>
        )}
      </div>

      {/* ================= ASSIGN COURIER MODAL ================= */}
      <AnimatePresence>
        {assignModalOrder && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAssignModalOrder(null)}
          >
            <motion.div
              className="modal-card"
              style={{ maxWidth: 680 }}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <h2 className="modal-title">
                    {t.admin.selectCourierTitle} #{assignModalOrder.id}
                  </h2>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {assignModalOrder.address.district}, {assignModalOrder.address.street} {assignModalOrder.address.house}
                  </div>
                </div>
                <button type="button" className="icon-btn" onClick={() => setAssignModalOrder(null)}>
                  <X size={18} />
                </button>
              </div>

              <div className="category-pills" style={{ marginBottom: 14 }}>
                {[
                  { key: 'free', label: `Свободны (${couriers.filter((c) => c.status === 'free').length})` },
                  { key: 'busy', label: `Заняты (${couriers.filter((c) => c.status === 'busy').length})` },
                  { key: 'inactive', label: `Не на смене (${couriers.filter((c) => c.status === 'inactive').length})` },
                  { key: 'all', label: `Все (${couriers.length})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`category-pill ${modalCourierFilter === tab.key ? 'active' : ''}`}
                    onClick={() => setModalCourierFilter(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {couriers
                  .filter((c) => modalCourierFilter === 'all' || c.status === modalCourierFilter)
                  .map((courier) => {
                    const isAvailable = courier.status === 'free';
                    const activeOrder = orders.find((o) => o.id === courier.currentOrderId);
                    return (
                      <div
                        key={courier.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                          padding: 12,
                          borderRadius: 'var(--radius-md)',
                          border: `1.5px solid ${isAvailable ? 'var(--brand-soft-border)' : 'var(--border)'}`,
                          background: 'var(--surface-alt)',
                          opacity: isAvailable ? 1 : 0.78,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                          <img src={courier.photo} alt={courier.firstName} className="courier-avatar" />
                          <div style={{ flex: 1, minWidth: 160 }}>
                            <div style={{ fontWeight: 800 }}>
                              {courier.firstName} {courier.lastName}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              {courier.phone} · {t.transport[courier.transport]} · {courier.zone || 'Ташкент'}
                            </div>
                            <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                              <span
                                className={`badge ${
                                  courier.status === 'free'
                                    ? 'badge-brand'
                                    : courier.status === 'busy'
                                    ? 'badge-warning'
                                    : 'badge-neutral'
                                }`}
                              >
                                {t.courierStatus[courier.status]}
                              </span>
                              <span className="badge badge-neutral">
                                <Clock size={11} /> {courier.shiftHours || '09:00 – 21:00'}
                              </span>
                              {courier.availableText && (
                                <span className="badge badge-neutral">
                                  {getText(courier.availableText)}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={!isAvailable}
                            onClick={() => {
                              assignCourier(assignModalOrder.id, courier.id);
                              setAssignModalOrder(null);
                            }}
                          >
                            {isAvailable ? 'Отправить заказ' : t.courierStatus[courier.status]}
                          </button>
                        </div>

                        {activeOrder && (
                          <div style={{ fontSize: '0.8rem', padding: '8px 10px', borderRadius: 8, background: 'var(--warning-soft)' }}>
                            <strong>#{activeOrder.id}:</strong>{' '}
                            {activeOrder.items.map((it) => `${it.quantity}× ${getText(it.name)}`).join(', ')}
                            {' → '}
                            <strong>
                              {activeOrder.address.district}, {activeOrder.address.street} {activeOrder.address.house}
                            </strong>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= PRODUCT MODAL ================= */}
      <AnimatePresence>
        {productModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProductModal(null)}
          >
            <motion.form
              className="modal-card"
              onSubmit={handleSaveProduct}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
            >
              <div className="modal-header">
                <h2 className="modal-title">
                  {productModal.id ? t.admin.editProduct : t.admin.addProduct}
                </h2>
                <button type="button" className="icon-btn" onClick={() => setProductModal(null)}>
                  <X size={18} />
                </button>
              </div>
              <div className="form-group">
                <label className="form-label">Название (RU)</label>
                <input
                  className="input"
                  required
                  value={productModal.name.ru}
                  onChange={(e) =>
                    setProductModal({
                      ...productModal,
                      name: {
                        ...productModal.name,
                        ru: e.target.value,
                        uz: productModal.name.uz || e.target.value,
                        en: productModal.name.en || e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Описание (RU)</label>
                <textarea
                  className="textarea"
                  value={productModal.description.ru}
                  onChange={(e) =>
                    setProductModal({
                      ...productModal,
                      description: {
                        ...productModal.description,
                        ru: e.target.value,
                        uz: productModal.description.uz || e.target.value,
                        en: productModal.description.en || e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Цена (UZS)</label>
                  <input
                    type="number"
                    className="input"
                    required
                    value={productModal.price}
                    onChange={(e) => setProductModal({ ...productModal, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Категория</label>
                  <select
                    className="select"
                    value={productModal.categoryId}
                    onChange={(e) => setProductModal({ ...productModal, categoryId: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{getText(cat.name)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">URL фотографии</label>
                <input
                  className="input"
                  required
                  value={productModal.image}
                  onChange={(e) => setProductModal({ ...productModal, image: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setProductModal(null)}>
                  {t.admin.cancel}
                </button>
                <button type="submit" className="btn btn-primary">{t.admin.save}</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= CATEGORY MODAL ================= */}
      <AnimatePresence>
        {categoryModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCategoryModal(null)}
          >
            <motion.form
              className="modal-card"
              onSubmit={handleSaveCategory}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
            >
              <div className="modal-header">
                <h2 className="modal-title">
                  {categoryModal.id ? t.admin.editCategory : t.admin.addCategory}
                </h2>
                <button type="button" className="icon-btn" onClick={() => setCategoryModal(null)}>
                  <X size={18} />
                </button>
              </div>
              <div className="form-group">
                <label className="form-label">Название (RU)</label>
                <input
                  className="input"
                  required
                  value={categoryModal.name.ru}
                  onChange={(e) =>
                    setCategoryModal({
                      ...categoryModal,
                      name: {
                        ru: e.target.value,
                        uz: categoryModal.name.uz || e.target.value,
                        en: categoryModal.name.en || e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">URL изображения</label>
                <input
                  className="input"
                  required
                  value={categoryModal.image}
                  onChange={(e) => setCategoryModal({ ...categoryModal, image: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCategoryModal(null)}>
                  {t.admin.cancel}
                </button>
                <button type="submit" className="btn btn-primary">{t.admin.save}</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= COURIER MODAL ================= */}
      <AnimatePresence>
        {courierModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCourierModal(null)}
          >
            <motion.form
              className="modal-card"
              onSubmit={handleSaveCourier}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
            >
              <div className="modal-header">
                <h2 className="modal-title">
                  {courierModal.id ? t.admin.editCourier : t.admin.addCourier}
                </h2>
                <button type="button" className="icon-btn" onClick={() => setCourierModal(null)}>
                  <X size={18} />
                </button>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Имя</label>
                  <input
                    className="input"
                    required
                    value={courierModal.firstName}
                    onChange={(e) => setCourierModal({ ...courierModal, firstName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Фамилия</label>
                  <input
                    className="input"
                    required
                    value={courierModal.lastName}
                    onChange={(e) => setCourierModal({ ...courierModal, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Телефон</label>
                  <input
                    className="input"
                    required
                    value={courierModal.phone}
                    onChange={(e) => setCourierModal({ ...courierModal, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Транспорт</label>
                  <select
                    className="select"
                    value={courierModal.transport}
                    onChange={(e) => setCourierModal({ ...courierModal, transport: e.target.value })}
                  >
                    {COURIER_TRANSPORTS.map((tr) => (
                      <option key={tr} value={tr}>{t.transport[tr]}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Зона / район</label>
                  <input
                    className="input"
                    value={courierModal.zone || ''}
                    onChange={(e) => setCourierModal({ ...courierModal, zone: e.target.value })}
                    placeholder="Юнусабадский р-н"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">График смены</label>
                  <input
                    className="input"
                    value={courierModal.shiftHours || ''}
                    onChange={(e) => setCourierModal({ ...courierModal, shiftHours: e.target.value })}
                    placeholder="09:00 – 21:00"
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">PIN для входа</label>
                  <input
                    className="input"
                    value={courierModal.pin || ''}
                    onChange={(e) => setCourierModal({ ...courierModal, pin: e.target.value })}
                    placeholder="1013"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">URL фото</label>
                  <input
                    className="input"
                    value={courierModal.photo}
                    onChange={(e) => setCourierModal({ ...courierModal, photo: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCourierModal(null)}>
                  {t.admin.cancel}
                </button>
                <button type="submit" className="btn btn-primary">{t.admin.save}</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
