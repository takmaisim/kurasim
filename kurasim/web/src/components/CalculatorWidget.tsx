import React from 'react'
import './CalculatorWidget.css'

interface CalculatorWidgetProps {
  compact?: boolean
}

const CalculatorWidget: React.FC<CalculatorWidgetProps> = ({ compact = false }) => {
  return (
    <div className={`calculator-widget ${compact ? 'compact' : ''}`}>
      {!compact && <h3>Hızlı Hesaplama</h3>}
      
      <div className="widget-form">
        <div className="form-group">
          <label>Toplam Fiyat</label>
          <input type="text" placeholder="1.000.000 ₺" />
        </div>
        
        <div className="form-group">
          <label>Mevcut Nakit</label>
          <input type="text" placeholder="200.000 ₺" />
        </div>
        
        <div className="form-group">
          <label>Vade</label>
          <select>
            <option>24 Ay</option>
            <option>36 Ay</option>
            <option>48 Ay</option>
          </select>
        </div>

        {!compact && (
          <>
            <div className="form-group">
              <label>Teslimat Ayı</label>
              <input type="text" placeholder="6" />
            </div>
            
            <div className="form-group">
              <label>Teslimat Eşiği</label>
              <input type="text" placeholder="40%" />
            </div>
          </>
        )}

        <button className="btn btn-primary">
          {compact ? 'Hesapla' : 'Detaylı Hesaplama Yap'}
        </button>
      </div>

      {!compact && (
        <div className="widget-result">
          <div className="result-item">
            <span>Aylık Ödeme:</span>
            <strong>12.500 ₺</strong>
          </div>
          <div className="result-item">
            <span>Toplam Ödeme:</span>
            <strong>300.000 ₺</strong>
          </div>
        </div>
      )}
    </div>
  )
}

export default CalculatorWidget