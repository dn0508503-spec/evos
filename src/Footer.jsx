import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, CheckCircle, Smartphone, Send } from 'lucide-react';
import { useApp } from './Context.jsx';

export default function Footer() {
  const { t, settings } = useApp();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="evos-logo" style={{ marginBottom: 12 }}>
              <span className="evos-logo-mark">E</span>
              <span>EVOS</span>
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14, maxWidth: 280 }}>
              {t.home.aboutText}
            </p>
            <span className="halal-badge">
              <CheckCircle size={14} /> {t.halal}
            </span>
          </div>

          <div>
            <h4 style={{ fontWeight: 700, marginBottom: 12 }}>EVOS</h4>
            <div className="footer-links">
              <Link to="/menu">{t.nav.menu}</Link>
              <Link to="/orders">{t.nav.orders}</Link>
              <Link to="/favorites">{t.nav.favorites}</Link>
              <Link to="/admin">{t.nav.admin}</Link>
              <Link to="/courier">{t.nav.courier}</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontWeight: 700, marginBottom: 12 }}>{t.footer.about}</h4>
            <div className="footer-links">
              <span>{t.footer.branches}</span>
              <span>{t.footer.vacancies}</span>
              <span>{t.footer.kids}</span>
              <span>{t.footer.offer}</span>
              <span>{t.footer.privacy}</span>
            </div>
          </div>

          <div>
            <h4 style={{ fontWeight: 700, marginBottom: 12 }}>{t.home.callOrder}</h4>
            <a
              href={`tel:${settings.phone.replace(/\s/g, '')}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '1.2rem',
                fontWeight: 800,
                color: 'var(--brand)',
                marginBottom: 12,
              }}
            >
              <Phone size={18} />
              {settings.phone}
            </a>
            <div className="footer-links" style={{ marginBottom: 14 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} /> {settings.workingHours}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} /> {settings.address}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <a
                href="https://t.me/evosuzbekistan"
                target="_blank"
                rel="noreferrer"
                className="icon-btn"
                aria-label="Telegram"
              >
                <Send size={16} />
              </a>
             
              <Link to="/menu" className="icon-btn" aria-label="App">
                <Smartphone size={16} />
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t.footer.rights}</span>
         
        </div>
      </div>
    </footer>
  );
}
