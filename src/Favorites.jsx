import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, ArrowRight } from 'lucide-react';
import { useApp } from './Context.jsx';
import { formatPrice } from './data.js';

export default function Favorites() {
  const { lang, t, getText, products, favorites, toggleFavorite, addToCart } = useApp();
  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">
            {t.favorites.title} ({favProducts.length})
          </h1>
        </div>

        {favProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Heart size={30} />
            </div>
            <h2 style={{ marginBottom: 8 }}>{t.favorites.emptyTitle}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              {t.favorites.emptyText}
            </p>
            <Link to="/menu" className="btn btn-primary">
              {t.cart.goToMenu} <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="products-grid">
            {favProducts.map((product) => (
              <article key={product.id} className="product-card">
                <div className="product-img-box">
                  <button
                    type="button"
                    className="fav-btn active"
                    onClick={() => toggleFavorite(product.id)}
                    aria-label="Remove from favorites"
                  >
                    <Heart size={16} fill="currentColor" />
                  </button>
                  <Link to={`/product/${product.id}`}>
                    <img src={product.image} alt={getText(product.name)} loading="lazy" />
                  </Link>
                </div>
                <div className="product-body">
                  <Link to={`/product/${product.id}`}>
                    <h3 className="product-title">{getText(product.name)}</h3>
                  </Link>
                  <p className="product-desc">{getText(product.description)}</p>
                  <div className="product-footer">
                    <span className="product-price">{formatPrice(product.price, lang)}</span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!product.available}
                      onClick={() => addToCart(product, 1, [])}
                    >
                      <Plus size={15} /> {t.product.addToCart}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
