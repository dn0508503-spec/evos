import React, { useState, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Scale,
  Flame,
  Check,
  Sparkles,
} from 'lucide-react';
import { useApp } from './Context.jsx';
import { COMMON_EXTRAS, formatPrice } from './data.js';

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t, getText, products, addToCart, favorites, toggleFavorite } = useApp();

  const product = products.find((p) => p.id === id);
  const [quantity, setQuantity] = useState(1);
  const [selectedExtraIds, setSelectedExtraIds] = useState([]);

  const availableExtras = useMemo(() => {
    if (!product?.extras?.length) return [];
    return COMMON_EXTRAS.filter((ex) => product.extras.includes(ex.id));
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.available && p.id !== product.id && p.categoryId === product.categoryId)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h2 style={{ marginBottom: 12 }}>{t.menu.empty}</h2>
            <Link to="/menu" className="btn btn-primary">
              <ArrowLeft size={16} /> {t.product.backToMenu}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isFav = favorites.includes(product.id);
  const selectedExtras = availableExtras.filter((ex) => selectedExtraIds.includes(ex.id));
  const extrasSum = selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
  const totalUnitPrice = product.price + extrasSum;
  const totalPrice = totalUnitPrice * quantity;

  const toggleExtra = (extraId) => {
    setSelectedExtraIds((prev) =>
      prev.includes(extraId) ? prev.filter((item) => item !== extraId) : [...prev, extraId]
    );
  };

  const handleAdd = () => {
    addToCart(product, quantity, selectedExtras);
  };

  return (
    <section className="section">
      <div className="container">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 18 }}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} /> {t.product.backToMenu}
        </button>

        <motion.div
          className="product-detail-card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ position: 'relative' }}>
            <img
              src={product.image}
              alt={getText(product.name)}
              className="product-detail-img"
            />
            <button
              type="button"
              className={`fav-btn ${isFav ? 'active' : ''}`}
              style={{ width: 42, height: 42, top: 14, right: 14 }}
              onClick={() => toggleFavorite(product.id)}
              aria-label="Favorite"
            >
              <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              {product.isNew && (
                <span className="badge badge-brand">
                  <Sparkles size={12} /> {t.home.newItems}
                </span>
              )}
              {product.isPromo && <span className="badge badge-danger">% Promo</span>}
              <span className="badge badge-neutral">{t.halal}</span>
            </div>

            <h1 style={{ fontSize: 'clamp(1.4rem, 2.8vw, 2rem)', fontWeight: 800, marginBottom: 10 }}>
              {getText(product.name)}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', lineHeight: 1.6 }}>
              {getText(product.description)}
            </p>

            <div className="product-meta-row">
              {product.weight && (
                <span className="meta-chip">
                  <Scale size={14} /> {t.product.weight}: {product.weight}
                </span>
              )}
              {product.calories && (
                <span className="meta-chip">
                  <Flame size={14} /> {t.product.calories}: {product.calories}
                </span>
              )}
            </div>

            {availableExtras.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 10 }}>
                  {t.product.extras}
                </h3>
                <div className="extras-list">
                  {availableExtras.map((extra) => {
                    const selected = selectedExtraIds.includes(extra.id);
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        className={`extra-option ${selected ? 'selected' : ''}`}
                        onClick={() => toggleExtra(extra.id)}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.88rem' }}>
                          {selected && <Check size={14} color="var(--brand)" />}
                          {getText(extra.name)}
                        </span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--brand)' }}>
                          +{formatPrice(extra.price, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
                marginTop: 18,
              }}
            >
              <div className="qty-control">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease"
                >
                  <Minus size={16} />
                </button>
                <span className="qty-val">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ flex: 1, minWidth: 200 }}
                disabled={!product.available}
                onClick={handleAdd}
              >
                <ShoppingBag size={18} />
                {product.available
                  ? `${t.product.addToCart} · ${formatPrice(totalPrice, lang)}`
                  : t.product.outOfStock}
              </button>
            </div>
          </div>
        </motion.div>

        {relatedProducts.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <h2 className="section-title" style={{ marginBottom: 18 }}>
              {t.product.related}
            </h2>
            <div className="products-grid">
              {relatedProducts.map((item) => (
                <article key={item.id} className="product-card">
                  <Link to={`/product/${item.id}`} className="product-img-box">
                    <img src={item.image} alt={getText(item.name)} loading="lazy" />
                  </Link>
                  <div className="product-body">
                    <Link to={`/product/${item.id}`}>
                      <h3 className="product-title">{getText(item.name)}</h3>
                    </Link>
                    <div className="product-footer">
                      <span className="product-price">{formatPrice(item.price, lang)}</span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => addToCart(item, 1, [])}
                      >
                        <Plus size={14} /> {t.product.addToCart}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
