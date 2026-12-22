import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Phone,
  MapPin,
  Check,
  Clock,
  ChefHat,
  Bike,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from './Context.jsx';
import { formatPrice } from './data.js';

function getStepIndex(status) {
  switch (status) {
    case 'new':
    case 'confirmed':
      return 0;
    case 'preparing':
    case 'ready':
      return 1;
    case 'waiting_courier':
    case 'courier_assigned':
      return 2;
    case 'picked_up':
    case 'on_the_way':
      return 3;
    case 'delivered':
      return 4;
    default:
      return -1;
  }
}

export default function Orders() {
  const { lang, t, getText, orders, couriers, repeatOrder } = useApp();
  const [expandedId, setExpandedId] = useState(orders[0]?.id || null);
  const navigate = useNavigate();

  const paymentLabels = {
    cash: t.checkout.cash,
    card_on_delivery: t.checkout.cardOnDelivery,
    online: t.checkout.online,
  };

  const handleRepeat = (order) => {
    repeatOrder(order);
    navigate('/cart');
  };

  const steps = [
    { label: t.status.new, icon: Clock },
    { label: t.status.preparing, icon: ChefHat },
    { label: t.status.courier_assigned, icon: Package },
    { label: t.status.on_the_way, icon: Bike },
    { label: t.status.delivered, icon: CheckCircle2 },
  ];

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">
            {t.orders.title} ({orders.length})
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Package size={30} />
            </div>
            <h2 style={{ marginBottom: 8 }}>{t.orders.emptyTitle}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              {t.orders.emptyText}
            </p>
            <Link to="/menu" className="btn btn-primary">
              {t.cart.goToMenu}
            </Link>
          </div>
        ) : (
          orders.map((order) => {
            const courier = couriers.find((c) => c.id === order.courierId);
            const activeStep = getStepIndex(order.status);
            const isExpanded = expandedId === order.id;

            return (
              <article key={order.id} className="order-card">
                <div className="order-card-top">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.1rem' }}>
                        {t.orders.orderNumber} #{order.id}
                      </strong>
                      <span className={`badge status-${order.status}`}>
                        {t.status[order.status] || order.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '1.08rem' }}>
                      {formatPrice(order.total, lang)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleRepeat(order)}
                    >
                      <RotateCcw size={14} /> {t.orders.repeat}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      {isExpanded ? t.orders.hide : t.orders.details}
                    </button>
                  </div>
                </div>

                {/* Delivery Progress Stepper */}
                {order.status !== 'cancelled' && (
                  <div className="stepper">
                    {steps.map((step, idx) => {
                      const done = idx < activeStep;
                      const active = idx === activeStep;
                      return (
                        <div
                          key={step.label}
                          className={`step-item ${done ? 'done' : ''} ${active ? 'active' : ''}`}
                        >
                          <div className="step-dot">
                            {done ? <Check size={14} /> : idx + 1}
                          </div>
                          <span className="step-label">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Assigned Courier Info */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-alt)',
                    marginTop: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  {courier ? (
                    <>
                      <img src={courier.photo} alt={courier.firstName} className="courier-avatar" style={{ width: 42, height: 42 }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                          {t.orders.courierAssigned}
                        </div>
                        <div style={{ fontWeight: 700 }}>
                          {courier.firstName} {courier.lastName} · {t.transport[courier.transport]}
                        </div>
                      </div>
                      <a
                        href={`tel:${courier.phone.replace(/\s/g, '')}`}
                        className="btn btn-primary btn-sm"
                      >
                        <Phone size={14} /> {courier.phone}
                      </a>
                    </>
                  ) : (
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      {t.orders.waitingCourier}
                    </span>
                  )}
                </div>

                {/* Expandable Details */}
                {isExpanded && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 16,
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 14,
                        marginBottom: 14,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4 }}>
                          {t.orders.address}
                        </div>
                        <div style={{ display: 'flex', gap: 6, fontSize: '0.9rem' }}>
                          <MapPin size={15} color="var(--brand)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>
                            {order.address.district}, {order.address.street} {order.address.house}
                            {order.address.apartment ? `, кв. ${order.address.apartment}` : ''}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4 }}>
                          {t.orders.payment}
                        </div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                          {paymentLabels[order.paymentMethod] || order.paymentMethod}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 8 }}>
                      {t.orders.items}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                            fontSize: '0.9rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={item.image}
                              alt={getText(item.name)}
                              style={{ width: 42, height: 34, objectFit: 'cover', borderRadius: 6 }}
                            />
                            <span>
                              {item.quantity} × {getText(item.name)}
                            </span>
                          </div>
                          <strong>{formatPrice(item.price * item.quantity, lang)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
