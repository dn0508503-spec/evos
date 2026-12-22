import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Heart, Plus, Sparkles, Tag, RotateCcw } from 'lucide-react';
import { useApp } from './Context.jsx';
import { formatPrice } from './data.js';

export default function Menu() {
  const { lang, t, getText, categories, products, addToCart, favorites, toggleFavorite } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  const handleCategoryClick = (catId) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: catId });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = products.filter((item) => {
      if (!item.available) return false;
      const matchesCat = selectedCategory === 'all' || item.categoryId === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const nameAll = `${item.name?.ru || ''} ${item.name?.uz || ''} ${item.name?.en || ''}`.toLowerCase();
      const descAll = `${item.description?.ru || ''} ${item.description?.uz || ''} ${item.description?.en || ''}`.toLowerCase();
      return nameAll.includes(q) || descAll.includes(q);
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popular') {
      list = [...list].sort((a, b) => Number(b.isPopular) - Number(a.isPopular));
    }

    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('default');
    setSearchParams({});
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ flexWrap: 'wrap' }}>
          <h1 className="section-title">
            {t.menu.title} ({filteredProducts.length})
          </h1>
        </div>

        {/* Search & Sort Toolbar */}
        <div className="menu-toolbar">
          <div className="search-wrap">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="input search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.menu.searchPlaceholder}
            />
          </div>

          <select
            className="select sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort"
          >
            <option value="default">{t.menu.sortDefault}</option>
            <option value="popular">{t.menu.sortPopular}</option>
            <option value="price_asc">{t.menu.sortPriceAsc}</option>
            <option value="price_desc">{t.menu.sortPriceDesc}</option>
          </select>
        </div>

        {/* Category Pills */}
        <div className="category-pills" style={{ marginBottom: 22 }}>
          <button
            type="button"
            className={`category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('all')}
          >
            {t.menu.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat.id)}
            >
              {getText(cat.name)}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{t.menu.empty}</p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              <RotateCcw size={16} /> {t.menu.resetFilters}
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => {
              const isFav = favorites.includes(product.id);
              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="product-card"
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
                        onClick={() => addToCart(product, 1, [])}
                      >
                        <Plus size={15} /> {t.product.addToCart}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
