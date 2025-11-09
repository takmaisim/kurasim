import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="logo">
              <span className="logo-icon">💰</span>
              <span className="logo-text">KuraSim</span>
            </div>
            <p className="footer-description">
              Kurasız ve erken teslimat finansman hesaplamaları için gelişmiş simülasyon aracı.
            </p>
          </div>

          <div className="footer-section">
            <h4>Bağlantılar</h4>
            <ul className="footer-links">
              <li><Link to="/">Ana Sayfa</Link></li>
              <li><Link to="/calculator">Hesaplama Aracı</Link></li>
              <li><a href="#privacy">Gizlilik Politikası</a></li>
              <li><a href="#terms">Kullanım Koşulları</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>İletişim</h4>
            <ul className="footer-links">
              <li><a href="mailto:info@kurasim.com">info@kurasim.com</a></li>
              <li><a href="tel:+905551234567">+90 (555) 123 45 67</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Bizi Takip Edin</h4>
            <div className="social-links">
              <a href="#" aria-label="Twitter">🐦</a>
              <a href="#" aria-label="LinkedIn">💼</a>
              <a href="#" aria-label="GitHub">🐙</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 KuraSim. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer