import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Package,
  CheckCircle2,
  Bike,
  LogOut,
  Sun,
  Moon,
  Home,
  MessageSquare,
  History,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useApp } from './Context.jsx';
import { formatPrice } from './data.js';

export default function Courier() {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    t,
    getText,
    couriers,
    orders,
    updateOrderStatus,
    activeCourier,
    loginCourier,
    logoutCourier,
  } = useApp();

  const [view, setView] = useState('active');
  const [filterStatus, setFilterStatus] = useState('all');

  const myOrders = useMemo(() => {
    if (!activeCourier) return [];
    return orders.filter((o) => o.courierId === activeCourier.id);
  }, [orders, activeCourier]);

  const activeOrders = useMemo(
    () => myOrders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled'),
    [myOrders]
  );

  const historyOrders = useMemo(
    () => myOrders.filter((o) => o.status === 'delivered' || o.status === 'cancelled'),
    [myOrders]
  );

  const visibleCouriers = useMemo(() => {
    if (filterStatus === 'all') return couriers;
    return couriers.filter((c) => c.status === filterStatus);
  }, [couriers, filterStatus]);

  // One-click Courier Selection Screen (no PIN needed)
  if (!activeCourier) {
    return (
      <div className="courier-portal">
        <header className="courier-header">
          <div
            className="container"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              padding: 0,
            }}
          >
            <Link to="/" className="evos-logo">
              <span className="evos-logo-mark">E</span>
              <span>EVOS · {t.nav.courier}</span>
            </Link>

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
              <Link to="/" className="btn btn-secondary btn-sm">
                <Home size={15} /> {t.courierPanel.backToSite}
              </Link>
            </div>
          </div>
        </header>

        <div className="container" style={{ paddingTop: 26 }}>
          <div style={{ marginBottom: 18 }}>
            <h1 className="section-title" style={{ marginBottom: 6 }}>
              {t.courierPanel.title}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Нажми на любого курьера, чтобы открыть его заказы и статусы доставки.
            </p>
          </div>

          <div className="category-pills" style={{ marginBottom: 18 }}>
            <button
              type="button"
              className={`category-pill ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              Все ({couriers.length})
            </button>
            <button
              type="button"
              className={`category-pill ${filterStatus === 'free' ? 'active' : ''}`}
              onClick={() => setFilterStatus('free')}
            >
              Свободны ({couriers.filter((c) => c.status === 'free').length})
            </button>
            <button
              type="button"
              className={`category-pill ${filterStatus === 'busy' ? 'active' : ''}`}
              onClick={() => setFilterStatus('busy')}
            >
              Заняты ({couriers.filter((c) => c.status === 'busy').length})
            </button>
            <button
              type="button"
              className={`category-pill ${filterStatus === 'inactive' ? 'active' : ''}`}
              onClick={() => setFilterStatus('inactive')}
            >
              Не на смене ({couriers.filter((c) => c.status === 'inactive').length})
            </button>
          </div>

          <div className="cards-grid-3">
            {visibleCouriers.map((courier) => {
              const assignedActiveCount = orders.filter(
                (o) => o.courierId === courier.id && o.status !== 'delivered' && o.status !== 'cancelled'
              ).length;

              return (
                <button
                  key={courier.id}
                  type="button"
                  className="courier-card"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    border:
                      assignedActiveCount > 0
                        ? '1.5px solid var(--brand)'
                        : '1px solid var(--border)',
                  }}
                  onClick={() => loginCourier(courier.id, courier.pin)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                    <img src={courier.photo} alt={courier.firstName} className="courier-avatar" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                        {courier.firstName} {courier.lastName}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {courier.id} · {t.transport[courier.transport]}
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
                    {assignedActiveCount > 0 && (
                      <span className="badge badge-danger">
                        Заказов: {assignedActiveCount}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={13} /> {courier.phone}
                    </div>
                    {courier.shiftHours && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                        <Clock size={13} /> {courier.shiftHours}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      marginTop: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      paddingTop: 8,
                      borderTop: '1px solid var(--border)',
                      color: 'var(--brand)',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                    }}
                  >
                    <span>Открыть кабинет</span>
                    <ArrowRight size={16} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="courier-portal">
      <header className="courier-header">
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            padding: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={activeCourier.photo}
              alt={activeCourier.firstName}
              className="courier-avatar"
              style={{ width: 44, height: 44 }}
            />
            <div>
              <div style={{ fontWeight: 800, lineHeight: 1.2 }}>
                {activeCourier.firstName} {activeCourier.lastName}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span
                  className={`badge ${
                    activeCourier.status === 'free'
                      ? 'badge-brand'
                      : activeCourier.status === 'busy'
                      ? 'badge-warning'
                      : 'badge-neutral'
                  }`}
                >
                  {t.courierStatus[activeCourier.status]}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <Bike size={12} style={{ verticalAlign: '-1px' }} /> {t.transport[activeCourier.transport]}
                </span>
              </div>
            </div>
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
            <Link to="/" className="icon-btn" title={t.courierPanel.backToSite}>
              <Home size={18} />
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={logoutCourier}
            >
              <LogOut size={15} /> Сменить курьера
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ maxWidth: 720, paddingTop: 20 }}>
        {/* Summary Bar */}
        <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 18 }}>
          <div className="kpi-card">
            <div className="kpi-icon"><Package size={20} /></div>
            <div>
              <div className="kpi-value">{activeOrders.length}</div>
              <div className="kpi-label">{t.courierPanel.activeOrders}</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon"><CheckCircle2 size={20} /></div>
            <div>
              <div className="kpi-value">{activeCourier.deliveredCount}</div>
              <div className="kpi-label">{t.courierPanel.completedCount}</div>
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            className={`btn ${view === 'active' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => setView('active')}
          >
            <Clock size={16} /> {t.courierPanel.activeOrders} ({activeOrders.length})
          </button>
          <button
            type="button"
            className={`btn ${view === 'history' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => setView('history')}
          >
            <History size={16} /> {t.courierPanel.history} ({historyOrders.length})
          </button>
        </div>

        {/* Active Orders */}
        {view === 'active' &&
          (activeOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Bike size={28} /></div>
              <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                {t.courierPanel.noActive}
              </p>
            </div>
          ) : (
            activeOrders.map((order) => (
              <article key={order.id} className="courier-order-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '1.15rem' }}>#{order.id}</strong>
                    <span className={`badge status-${order.status}`}>
                      {t.status[order.status]}
                    </span>
                  </div>
                  <strong style={{ fontSize: '1.08rem', color: 'var(--brand)' }}>
                    {formatPrice(order.total, lang)}
                  </strong>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>{order.customer.name}</span>
                    <a
                      href={`tel:${order.customer.phone.replace(/\s/g, '')}`}
                      className="btn btn-outline btn-sm"
                    >
                      <Phone size={14} /> {order.customer.phone}
                    </a>
                  </div>

                  <div style={{ display: 'flex', gap: 8, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                    <MapPin size={16} color="var(--brand)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      {order.address.district}, {order.address.street} {order.address.house}
                      {order.address.apartment ? `, кв. ${order.address.apartment}` : ''}
                      {order.address.entrance ? `, под. ${order.address.entrance}` : ''}
                      {order.address.floor ? `, эт. ${order.address.floor}` : ''}
                    </span>
                  </div>

                  {order.address.comment && (
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                        padding: '9px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--warning-soft)',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                      }}
                    >
                      <MessageSquare size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{order.address.comment}</span>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-alt)',
                    fontSize: '0.88rem',
                  }}
                >
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}
                    >
                      <span>{item.quantity} × {getText(item.name)}</span>
                      <strong>{formatPrice(item.price * item.quantity, lang)}</strong>
                    </div>
                  ))}
                </div>

                <div className="courier-status-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${order.status === 'courier_assigned' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => updateOrderStatus(order.id, 'courier_assigned')}
                  >
                    {t.courierPanel.accept}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${order.status === 'picked_up' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => updateOrderStatus(order.id, 'picked_up')}
                  >
                    {t.courierPanel.pickedUp}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${order.status === 'on_the_way' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => updateOrderStatus(order.id, 'on_the_way')}
                  >
                    {t.courierPanel.onTheWay}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => updateOrderStatus(order.id, 'delivered')}
                  >
                    <CheckCircle2 size={15} /> {t.courierPanel.delivered}
                  </button>
                </div>
              </article>
            ))
          ))}

        {/* History */}
        {view === 'history' &&
          (historyOrders.length === 0 ? (
            <div className="empty-state">
              <p style={{ color: 'var(--text-secondary)' }}>{t.courierPanel.noHistory}</p>
            </div>
          ) : (
            historyOrders.map((order) => (
              <div key={order.id} className="courier-order-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <strong>#{order.id}</strong> · {order.customer.name}
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800 }}>{formatPrice(order.total, lang)}</div>
                    <span className={`badge status-${order.status}`}>{t.status[order.status]}</span>
                  </div>
                </div>
              </div>
            ))
          ))}
      </div>
    </div>
  );
}
