import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Heart,
  Plus,
  Sparkles,
  Flame,
  Tag,
  Smartphone,
  Star,
  X,
} from 'lucide-react';
import { useApp } from './Context.jsx';
import { BANNERS, formatPrice } from './data.js';

function ProductCard({ product }) {
  const { lang, t, getText, addToCart, favorites, toggleFavorite } = useApp();
  const isFav = favorites.includes(product.id);

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.28 }}
    >
      <div className="product-img-box">
        <div className="product-tags">
          {product.isNew && (
            <span className="badge badge-brand">
              <Sparkles size={11} /> {t.home.newItems}
            </span>
          )}
          {product.isPromo && (
            <span className="badge badge-danger">
              <Tag size={11} /> %
            </span>
          )}
        </div>

        <button
          type="button"
          className={`fav-btn ${isFav ? 'active' : ''}`}
          onClick={() => toggleFavorite(product.id)}
          aria-label="Favorite"
        >
          <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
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
            <Plus size={15} />
            {product.available ? t.product.addToCart : t.product.outOfStock}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default function Home() {
  const { lang, t, getText, categories, products } = useApp();
  const [bannerIndex, setBannerIndex] = useState(0);
  const [showAtomAd, setShowAtomAd] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % BANNERS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const seen = sessionStorage.getItem('atom_shop_ad_seen');
    if (!seen) {
      const adTimer = setTimeout(() => setShowAtomAd(true), 900);
      return () => clearTimeout(adTimer);
    }
  }, []);

  const closeAtomAd = () => {
    setShowAtomAd(false);
    sessionStorage.setItem('atom_shop_ad_seen', '1');
  };

  const atomCopy =
    {
      ru: {
        badge: 'Партнёр · Реклама',
        title: 'Atom Shop — Star & NFT Shop',
        desc: 'Telegram Stars, эксклюзивные NFT-подарки и цифровые коллекции с мгновенной выдачей 24/7.',
        cta: 'Перейти в Atom Shop',
      },
      uz: {
        badge: 'Hamkor · Reklama',
        title: 'Atom Shop — Star & NFT Shop',
        desc: 'Telegram Stars, eksklyuziv NFT sovg‘alar va raqamli kolleksiyalar 24/7 tezkor yetkazib berish bilan.',
        cta: 'Atom Shopga o‘tish',
      },
      en: {
        badge: 'Partner · Ad',
        title: 'Atom Shop — Star & NFT Shop',
        desc: 'Telegram Stars, exclusive NFT gifts, and digital collectibles with instant 24/7 delivery.',
        cta: 'Visit Atom Shop',
      },
    }[lang] || {
      badge: 'Партнёр · Реклама',
      title: 'Atom Shop — Star & NFT Shop',
      desc: 'Telegram Stars, эксклюзивные NFT-подарки и цифровые коллекции с мгновенной выдачей 24/7.',
      cta: 'Перейти в Atom Shop',
    };

  const currentBanner = BANNERS[bannerIndex];
  const visibleProducts = products.filter((p) => p.available);
  const popularProducts = visibleProducts.filter((p) => p.isPopular).slice(0, 8);
  const newProducts = visibleProducts.filter((p) => p.isNew).slice(0, 4);
  const promoProducts = visibleProducts.filter((p) => p.isPromo).slice(0, 4);
  const recommendedProducts = visibleProducts.filter((p) => p.isRecommended).slice(0, 4);

  const prevBanner = () =>
    setBannerIndex((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
  const nextBanner = () => setBannerIndex((prev) => (prev + 1) % BANNERS.length);

  return (
    <div>
      {/* Hero Banner Slider */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-slider">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner.id}
                className="hero-slide"
                initial={{ opacity: 0.3, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.3 }}
                transition={{ duration: 0.45 }}
              >
                <img
                  src={currentBanner.image}
                  alt={getText(currentBanner.title)}
                  className="hero-bg-img"
                />
                <div className="hero-overlay" />
                <div className="hero-content">
                  <span className="hero-badge">
                    <Flame size={14} /> {getText(currentBanner.badge)}
                  </span>
                  <h1 className="hero-title">{getText(currentBanner.title)}</h1>
                  <p className="hero-subtitle">{getText(currentBanner.subtitle)}</p>
                  <Link to={currentBanner.link} className="btn btn-primary btn-lg">
                    {getText(currentBanner.cta)} <ArrowRight size={18} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="hero-dots">
              {BANNERS.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  className={`hero-dot ${idx === bannerIndex ? 'active' : ''}`}
                  onClick={() => setBannerIndex(idx)}
                  aria-label={`Banner ${idx + 1}`}
                />
              ))}
            </div>

            <div className="hero-controls">
              <button type="button" className="hero-arrow" onClick={prevBanner} aria-label="Previous">
                <ChevronLeft size={20} />
              </button>
              <button type="button" className="hero-arrow" onClick={nextBanner} aria-label="Next">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.home.categories}</h2>
            <Link to="/menu" className="section-link">
              {t.home.allMenu} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="categories-grid">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/menu?category=${cat.id}`}
                className="category-card"
              >
                <div className="category-img-wrap">
                  <img src={cat.image} alt={getText(cat.name)} loading="lazy" />
                </div>
                <span className="category-name">{getText(cat.name)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.home.popular}</h2>
            <Link to="/menu" className="section-link">
              {t.home.allMenu} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="products-grid">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      {promoProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{t.home.promos}</h2>
              <Link to="/menu?category=combo" className="section-link">
                {t.home.allMenu} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="products-grid">
              {promoProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{t.home.newItems}</h2>
              <Link to="/menu" className="section-link">
                {t.home.allMenu} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="products-grid">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Info & Stats */}
      <section className="section">
        <div className="container">
          <div className="info-banner">
            <div>
              <span className="badge badge-brand" style={{ marginBottom: 12 }}>
                EVOS · 2006–2026
              </span>
              <h2 className="section-title" style={{ marginBottom: 12 }}>
                {t.home.aboutTitle}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                {t.home.aboutText}
              </p>
              <Link to="/menu" className="btn btn-primary">
                {t.home.allMenu} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-value">80+</div>
                <div className="stat-label">{t.home.statBranches}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">30 {lang === 'uz' ? 'daq' : lang === 'en' ? 'min' : 'мин'}</div>
                <div className="stat-label">{t.home.statTime}</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">25k+</div>
                <div className="stat-label">{t.home.statOrders}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended */}
      {recommendedProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">{t.home.recommended}</h2>
            </div>
            <div className="products-grid">
              {recommendedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* App Promo Banner */}
      <section className="section">
        <div className="container">
          <div className="app-promo">
            <div>
              <h2 className="app-promo-title">{t.home.appTitle}</h2>
              <p className="app-promo-sub">{t.home.appSubtitle}</p>
            </div>
            <div className="app-store-btns">
              <Link to="/menu" className="store-pill">
                <Smartphone size={20} />
                <span>App Store</span>
              </Link>
              <Link to="/menu" className="store-pill">
                <Smartphone size={20} />
                <span>Google Play</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Atom Shop — Star & NFT Promo Flyer */}
      <section className="section">
        <div className="container">
          <motion.div
            className="atom-flyer"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35 }}
          >
            <img
              src="src/atom-shop.jpg"
              alt="Atom Shop — Star & NFT Shop"
              className="atom-flyer-img"
            />
            <div>
              <span className="atom-flyer-badge">
                <Star size={13} fill="currentColor" /> {atomCopy.badge}
              </span>
              <h2 className="atom-flyer-title">{atomCopy.title}</h2>
              <p className="atom-flyer-desc">{atomCopy.desc}</p>
            </div>
            <a
              href="https://t.me/atomshop_uz"
              target="_blank"
              rel="noreferrer"
              className="atom-flyer-btn"
            >
              {atomCopy.cta} <ArrowRight size={17} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Atom Shop Entry Popup Flyer */}
      <AnimatePresence>
        {showAtomAd && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAtomAd}
          >
            <motion.div
              className="atom-modal-card"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 16 }}
              transition={{ type: 'spring', damping: 24, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="atom-modal-close"
                onClick={closeAtomAd}
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <img
                src="/images/atom-shop.jpg"
                alt="Atom Shop"
                className="atom-modal-img"
              />
              <span className="atom-flyer-badge">
                <Star size={13} fill="currentColor" /> {atomCopy.badge}
              </span>
              <h2 style={{ fontSize: '1.55rem', fontWeight: 900, marginBottom: 10 }}>
                {atomCopy.title}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.86)', fontSize: '0.94rem', marginBottom: 22 }}>
                {atomCopy.desc}
              </p>
              <a
                href="https://t.me/"
                target="_blank"
                rel="noreferrer"
                className="atom-flyer-btn"
                style={{ width: '100%' }}
                onClick={closeAtomAd}
              >
                {atomCopy.cta} <ArrowRight size={17} />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
