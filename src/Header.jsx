import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Phone,
  ShoppingBag,
  Sun,
  Moon,
  User,
  Menu as MenuIcon,
  X,
  Heart,
  Package,
  Shield,
  Bike,
  UtensilsCrossed,
  Home as HomeIcon,
  LogOut,
} from 'lucide-react';
import { useApp } from './Context.jsx';

export default function Header() {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    t,
    settings,
    cartCount,
    favorites,
    user,
    loginUser,
    logoutUser,
    loginModalOpen,
    setLoginModalOpen,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('+998 ');
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim() || phoneInput.trim().length < 7) return;
    loginUser(nameInput, phoneInput);
    setNameInput('');
    setPhoneInput('+998 ');
  };

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container header-inner">
          <Link to="/" className="evos-logo" aria-label="EVOS">
            <span className="evos-logo-mark">E</span>
            <span>EVOS</span>
          </Link>

          <nav className="header-nav" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {t.nav.menu}
            </NavLink>
            <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {t.nav.favorites}
              {favorites.length > 0 ? ` (${favorites.length})` : ''}
            </NavLink>
            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {t.nav.orders}
            </NavLink>
            <NavLink to="/admin" className="nav-link">
              {t.nav.admin}
            </NavLink>
            <NavLink to="/courier" className="nav-link">
              {t.nav.courier}
            </NavLink>
          </nav>

          <div className="header-actions">
            <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="header-phone">
              <Phone size={15} />
              <span>{settings.phone}</span>
            </a>

            <div className="lang-switcher" role="group" aria-label="Language">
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

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {user ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm header-desktop-only"
                onClick={logoutUser}
                title={t.nav.logout}
              >
                <User size={15} />
                <span>{user.name}</span>
                <LogOut size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm header-desktop-only"
                onClick={() => setLoginModalOpen(true)}
              >
                <User size={15} />
                <span>{t.nav.login}</span>
              </button>
            )}

            <Link to="/cart" className="cart-btn" aria-label={t.nav.cart}>
              <ShoppingBag size={18} />
              <span className="cart-label">{t.nav.cart}</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="mobile-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            >
              <div className="drawer-header">
                <Link to="/" className="evos-logo">
                  <span className="evos-logo-mark">E</span>
                  <span>EVOS</span>
                </Link>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="lang-switcher" style={{ width: '100%', justifyContent: 'space-between' }}>
                {['ru', 'uz', 'en'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`lang-btn ${lang === code ? 'active' : ''}`}
                    style={{ flex: 1, padding: '8px' }}
                    onClick={() => setLang(code)}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>

              <nav className="drawer-links">
                <NavLink to="/" end className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
                  <HomeIcon size={18} /> {t.nav.home}
                </NavLink>
                <NavLink to="/menu" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
                  <UtensilsCrossed size={18} /> {t.nav.menu}
                </NavLink>
                <NavLink to="/favorites" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
                  <Heart size={18} /> {t.nav.favorites} ({favorites.length})
                </NavLink>
                <NavLink to="/orders" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
                  <Package size={18} /> {t.nav.orders}
                </NavLink>
                <NavLink to="/admin" className="drawer-link">
                  <Shield size={18} /> {t.nav.admin}
                </NavLink>
                <NavLink to="/courier" className="drawer-link">
                  <Bike size={18} /> {t.nav.courier}
                </NavLink>
              </nav>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <a
                  href={`tel:${settings.phone.replace(/\s/g, '')}`}
                  className="btn btn-secondary btn-block"
                >
                  <Phone size={16} />
                  {settings.phone}
                </a>
                {user ? (
                  <button type="button" className="btn btn-outline btn-block" onClick={logoutUser}>
                    <LogOut size={16} /> {user.name} ({t.nav.logout})
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      setDrawerOpen(false);
                      setLoginModalOpen(true);
                    }}
                  >
                    <User size={16} /> {t.nav.login}
                  </button>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Client Login Modal */}
      <AnimatePresence>
        {loginModalOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLoginModalOpen(false)}
          >
            <motion.div
              className="modal-card"
              style={{ maxWidth: 420 }}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2 className="modal-title">{t.auth.title}</h2>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setLoginModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 18, fontSize: '0.92rem' }}>
                {t.auth.subtitle}
              </p>
              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label className="form-label">{t.auth.nameLabel}</label>
                  <input
                    className="input"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Aziz"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.auth.phoneLabel}</label>
                  <input
                    className="input"
                    required
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+998 90 123 45 67"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block btn-lg">
                  {t.auth.submit}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
