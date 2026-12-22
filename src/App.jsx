import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from './Context.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Home from './Home.jsx';
import Menu from './Menu.jsx';
import Product from './Product.jsx';
import Cart from './Cart.jsx';
import Checkout from './Checkout.jsx';
import Orders from './Orders.jsx';
import Favorites from './Favorites.jsx';
import Admin from './Admin.jsx';
import Courier from './Courier.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="page-transition-wrap"
    >
      {children}
    </motion.div>
  );
}

function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="toast-container" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'error'
              ? AlertCircle
              : toast.type === 'info'
              ? Info
              : CheckCircle2;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.92 }}
              transition={{ duration: 0.22 }}
              className={`toast-item toast-${toast.type || 'success'}`}
            >
              <Icon size={18} className="toast-icon" />
              <span className="toast-message">{toast.message}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => removeToast(toast.id)}
                aria-label="Close"
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isCourierRoute = location.pathname.startsWith('/courier');
  const isStandalonePanel = isAdminRoute || isCourierRoute;

  return (
    <div className={`app-shell ${isStandalonePanel ? 'panel-mode' : 'storefront-mode'}`}>
      <ScrollToTop />
      {!isStandalonePanel && <Header />}

      <main className={isStandalonePanel ? 'panel-main' : 'storefront-main'}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <Home />
                </PageTransition>
              }
            />
            <Route
              path="/menu"
              element={
                <PageTransition>
                  <Menu />
                </PageTransition>
              }
            />
            <Route
              path="/product/:id"
              element={
                <PageTransition>
                  <Product />
                </PageTransition>
              }
            />
            <Route
              path="/cart"
              element={
                <PageTransition>
                  <Cart />
                </PageTransition>
              }
            />
            <Route
              path="/checkout"
              element={
                <PageTransition>
                  <Checkout />
                </PageTransition>
              }
            />
            <Route
              path="/orders"
              element={
                <PageTransition>
                  <Orders />
                </PageTransition>
              }
            />
            <Route
              path="/favorites"
              element={
                <PageTransition>
                  <Favorites />
                </PageTransition>
              }
            />
            <Route path="/admin" element={<Admin initialTab="dashboard" />} />
            <Route path="/admin/delivery" element={<Admin initialTab="delivery" />} />
            <Route path="/courier" element={<Courier />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      {!isStandalonePanel && <Footer />}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return <AppLayout />;
}
