import React from 'react'
import { Link } from 'react-router-dom'
import CalculatorWidget from '../components/CalculatorWidget'
import './HomePage.css'

const HomePage: React.FC = () => {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Kurasız Finansman Hesaplamaları İçin
                <span className="highlight"> Akıllı Çözüm</span>
              </h1>
              <p className="hero-description">
                KuraSim ile en uygun finansman planınızı oluşturun, ödeme takvimlerinizi görselleştirin 
                ve tasarruf fırsatlarını keşfedin. Profesyonel simülasyon aracımız ile kararlarınızı 
                güvenle alın.
              </p>
              <div className="hero-actions">
                <Link to="/calculator" className="btn btn-primary btn-lg">
                  Hemen Hesapla
                </Link>
                <a href="#features" className="btn btn-secondary btn-lg">
                  Özellikleri Keşfet
                </a>
              </div>
            </div>
            <div className="hero-visual">
              <CalculatorWidget compact />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="container">
          <div className="section-header">
            <h2>Neden KuraSim?</h2>
            <p>İşiniz için geliştirilmiş güçlü özellikler</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🚀</div>
              <h3>Hızlı Hesaplama</h3>
              <p>Anlık simülasyonlar ile en uygun finansman planınızı saniyeler içinde görün.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Detaylı Analiz</h3>
              <p>Aylık ödeme planları, nakit akışı analizleri ve karşılaştırmalı raporlar.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💾</div>
              <h3>Bulut Kayıt</h3>
              <p>Senaryolarınızı kaydedin, dilediğiniz zaman erişin ve karşılaştırın.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📤</div>
              <h3>Kolay Export</h3>
              <p>PDF ve Excel formatlarında raporlar oluşturun ve paylaşın.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Mobil Uyumlu</h3>
              <p>İster bilgisayarınızda ister mobil cihazınızda, her yerden erişim.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Güvenli</h3>
              <p>Verileriniz şifrelenir, gizliliğiniz ve güvenliğiniz önceliğimizdir.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Hesaplamaya Başlayın</h2>
            <p>KuraSim ile finansman planınızı oluşturun ve tasarruf fırsatlarını keşfedin.</p>
            <Link to="/calculator" className="btn btn-primary btn-lg">
              Ücretsiz Hesapla
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage