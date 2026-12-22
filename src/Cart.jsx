import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Minus, Plus, Tag, ArrowRight, X, Truck } from 'lucide-react';
import { useApp } from './Context.jsx';
import { formatPrice } from './data.js';

export default function Cart() {
  const {
    lang,
    t,
    getText,
    settings,
    cart,
    cartSubtotal,
    cartDiscount,
    deliveryFee,
    cartTotal,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useApp();

  const [promoInput, setPromoInput] = useState('');

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const ok = applyPromoCode(promoInput);
    if (ok) setPromoInput('');
  };

  const remainingForFree = Math.max(
    0,
    settings.freeDeliveryThreshold - (cartSubtotal - cartDiscount)
  );

  if (cart.length === 0) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">
              <ShoppingBag size={30} />
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 }}>
              {t.cart.emptyTitle}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
              {t.cart.emptyText}
            </p>
            <Link to="/menu" className="btn btn-primary btn-lg">
              {t.cart.goToMenu} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ flexWrap: 'wrap' }}>
          <h1 className="section-title">{t.cart.title}</h1>
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={clearCart}>
            <Trash2 size={15} /> {t.cart.clear}
          </button>
        </div>

        <div className="two-col-layout">
          <div className="surface-card">
            {cart.map((item) => (
              <div key={item.key} className="cart-item-row">
                <img src={item.image} alt={getText(item.name)} className="cart-item-img" />

                <div className="cart-item-info">
                  <Link
                    to={`/product/${item.productId}`}
                    style={{ fontWeight: 700, fontSize: '0.98rem', display: 'block' }}
                  >
                    {getText(item.name)}
                  </Link>
                  {item.extras?.length > 0 && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      + {item.extras.map((ex) => getText(ex.name)).join(', ')}
                    </p>
                  )}
                  <p style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--brand)', marginTop: 4 }}>
                    {formatPrice(item.price, lang)}
                  </p>
                </div>

                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => updateCartQuantity(item.key, -1)}
                    aria-label="Decrease"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="qty-val">{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => updateCartQuantity(item.key, 1)}
                    aria-label="Increase"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div style={{ minWidth: 96, textAlign: 'right', fontWeight: 800 }}>
                  {formatPrice(item.price * item.quantity, lang)}
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 34, height: 34, color: 'var(--danger)' }}
                  onClick={() => removeFromCart(item.key)}
                  aria-label="Remove"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <aside className="surface-card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 12 }}>
              {t.checkout.orderSummary}
            </h2>

            {remainingForFree > 0 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--brand-soft)',
                  color: 'var(--brand)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  marginBottom: 14,
                }}
              >
                <Truck size={16} />
                <span>
                  {t.cart.freeHint} {formatPrice(remainingForFree, lang)}
                </span>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--brand-soft)',
                  color: 'var(--brand)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                <Truck size={16} />
                <span>{t.cart.delivery}: {t.cart.free}</span>
              </div>
            )}

            <form onSubmit={handlePromoSubmit} className="promo-form">
              <input
                type="text"
                className="input"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder={t.cart.promoPlaceholder}
              />
              <button type="submit" className="btn btn-secondary">
                {t.cart.apply}
              </button>
            </form>

            {appliedPromo && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--success-soft)',
                  color: 'var(--brand)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Tag size={14} /> {appliedPromo.code}
                </span>
                <button type="button" onClick={removePromoCode} aria-label="Remove promo">
                  <X size={15} />
                </button>
              </div>
            )}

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

            <Link
              to="/checkout"
              className="btn btn-primary btn-lg btn-block"
              style={{ marginTop: 18 }}
            >
              {t.cart.checkout} <ArrowRight size={18} />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
