import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Banknote, CreditCard, Smartphone, CheckCircle2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from './Context.jsx';
import { formatPrice } from './data.js';

export default function Checkout() {
  const {
    lang,
    t,
    getText,
    user,
    cart,
    cartSubtotal,
    cartDiscount,
    deliveryFee,
    cartTotal,
    createOrder,
  } = useApp();

  const [customer, setCustomer] = useState({
    name: user?.name || '',
    phone: user?.phone || '+998 ',
  });

  const [address, setAddress] = useState({
    district: '',
    street: '',
    house: '',
    apartment: '',
    entrance: '',
    floor: '',
    comment: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [createdOrder, setCreatedOrder] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cart.length) return;
    const order = createOrder({
      customer,
      address,
      paymentMethod,
    });
    setCreatedOrder(order);
  };

  if (createdOrder) {
    return (
      <section className="section">
        <div className="container">
          <motion.div
            className="empty-state"
            style={{ maxWidth: 560, margin: '0 auto' }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="empty-icon" style={{ width: 78, height: 78 }}>
              <CheckCircle2 size={42} />
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: 8 }}>
              {t.checkout.successTitle}
            </h1>
            <p className="badge badge-brand" style={{ fontSize: '0.95rem', marginBottom: 14 }}>
              #{createdOrder.id} · {formatPrice(createdOrder.total, lang)}
            </p>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              {t.checkout.successText}
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/orders" className="btn btn-primary btn-lg">
                {t.checkout.trackOrder} <ArrowRight size={18} />
              </Link>
              <Link to="/menu" className="btn btn-secondary btn-lg">
                {t.cart.goToMenu}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">
              <ShoppingBag size={30} />
            </div>
            <h2 style={{ marginBottom: 8 }}>{t.cart.emptyTitle}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              {t.cart.emptyText}
            </p>
            <Link to="/menu" className="btn btn-primary">
              {t.cart.goToMenu}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: 22 }}>
          {t.checkout.title}
        </h1>

        <form onSubmit={handleSubmit} className="two-col-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Contact Details */}
            <div className="surface-card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 14 }}>
                {t.checkout.contactTitle}
              </h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{t.checkout.name} *</label>
                  <input
                    className="input"
                    required
                    value={customer.name}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Aziz Karimov"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.checkout.phone} *</label>
                  <input
                    className="input"
                    required
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="+998 90 123 45 67"
                  />
                </div>
              </div>
            </div>

            {/* Address Details */}
            <div className="surface-card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 14 }}>
                {t.checkout.addressTitle}
              </h2>
              <div className="form-group">
                <label className="form-label">{t.checkout.district} *</label>
                <input
                  className="input"
                  required
                  value={address.district}
                  onChange={(e) => setAddress((prev) => ({ ...prev, district: e.target.value }))}
                  placeholder="Чиланзарский р-н / Yunusobod"
                />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">{t.checkout.street} *</label>
                  <input
                    className="input"
                    required
                    value={address.street}
                    onChange={(e) => setAddress((prev) => ({ ...prev, street: e.target.value }))}
                    placeholder="ул. Амира Темура"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.checkout.house} *</label>
                  <input
                    className="input"
                    required
                    value={address.house}
                    onChange={(e) => setAddress((prev) => ({ ...prev, house: e.target.value }))}
                    placeholder="12A"
                  />
                </div>
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">{t.checkout.apartment}</label>
                  <input
                    className="input"
                    value={address.apartment}
                    onChange={(e) => setAddress((prev) => ({ ...prev, apartment: e.target.value }))}
                    placeholder="45"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.checkout.entrance}</label>
                  <input
                    className="input"
                    value={address.entrance}
                    onChange={(e) => setAddress((prev) => ({ ...prev, entrance: e.target.value }))}
                    placeholder="2"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.checkout.floor}</label>
                  <input
                    className="input"
                    value={address.floor}
                    onChange={(e) => setAddress((prev) => ({ ...prev, floor: e.target.value }))}
                    placeholder="5"
                  />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{t.checkout.comment}</label>
                <textarea
                  className="textarea"
                  value={address.comment}
                  onChange={(e) => setAddress((prev) => ({ ...prev, comment: e.target.value }))}
                  placeholder="..."
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="surface-card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 14 }}>
                {t.checkout.paymentTitle}
              </h2>

              <label className={`payment-option ${paymentMethod === 'cash' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cash'}
                  onChange={() => setPaymentMethod('cash')}
                />
                <Banknote size={20} color="var(--brand)" />
                <span style={{ fontWeight: 600 }}>{t.checkout.cash}</span>
              </label>

              <label className={`payment-option ${paymentMethod === 'card_on_delivery' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'card_on_delivery'}
                  onChange={() => setPaymentMethod('card_on_delivery')}
                />
                <CreditCard size={20} color="var(--brand)" />
                <span style={{ fontWeight: 600 }}>{t.checkout.cardOnDelivery}</span>
              </label>

              <label className={`payment-option ${paymentMethod === 'online' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                />
                <Smartphone size={20} color="var(--brand)" />
                <div>
                  <div style={{ fontWeight: 600 }}>{t.checkout.online}</div>
                  {paymentMethod === 'online' && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {t.checkout.onlineNote}
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="surface-card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 14 }}>
              {t.checkout.orderSummary}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {cart.map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    fontSize: '0.9rem',
                  }}
                >
                  <span>
                    {item.quantity} × {getText(item.name)}
                  </span>
                  <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {formatPrice(item.price * item.quantity, lang)}
                  </span>
                </div>
              ))}
            </div>

            <div className="summary-row">
              <span>{t.cart.subtotal}</span>
              <span>{formatPrice(cartSubtotal, lang)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="summary-row" style={{ color: 'var(--brand)', fontWeight: 600 }}>
                <span>{t.cart.discount}</span>
                <span>-{formatPrice(cartDiscount, lang)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>{t.cart.delivery}</span>
              <span>{deliveryFee === 0 ? t.cart.free : formatPrice(deliveryFee, lang)}</span>
            </div>
            <div className="summary-row total">
              <span>{t.cart.total}</span>
              <span>{formatPrice(cartTotal, lang)}</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              style={{ marginTop: 18 }}
            >
              {t.checkout.placeOrder}
            </button>
          </aside>
        </form>
      </div>
    </section>
  );
}
