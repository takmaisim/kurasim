import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { CalculationInput, CalculationResult } from '../services/calculationService'
import { formatCurrency, formatPercentage } from '../utils/calculation'
import './CalculationResultDisplay.css'

interface CalculationResultDisplayProps {
  inputs: CalculationInput
  results: CalculationResult
  scenarioName: string
}

const CalculationResultDisplay: React.FC<CalculationResultDisplayProps> = ({
  inputs,
  results,
  scenarioName
}) => {
  const chartData = results.paymentSchedule.map(item => ({
    ay: item.month,
    tutar: item.amount,
    birikimli: item.cumulative,
    tip: item.type === 'pre-delivery' ? 'Teslimat Öncesi' : 'Teslimat Sonrası'
  }))

  return (
    <div className="calculation-results">
      <div className="results-header">
        <h2>{scenarioName}</h2>
        <p className="results-subtitle">Finansman Hesaplama Sonuçları</p>
      </div>

      <div className="results-grid">
        <div className="result-card summary-card">
          <h3>Özet</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">Toplam Yatırım</span>
              <span className="summary-value">{formatCurrency(inputs.price)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Mevcut Nakit</span>
              <span className="summary-value">{formatCurrency(inputs.totalCash)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Finanse Edilen</span>
              <span className="summary-value">{formatCurrency(results.financedAmount)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Teslimat Hedefi</span>
              <span className="summary-value">{formatCurrency(results.deliverTarget)}</span>
            </div>
          </div>
        </div>

        <div className="result-card payment-card">
          <h3>Ödeme Planı</h3>
          <div className="payment-details">
            <div className="payment-item">
              <span className="payment-label">Aylık Ön Ödeme</span>
              <span className="payment-value">{formatCurrency(results.monthlyPreDeliver)}</span>
              <span className="payment-period">{results.deliverPrepaidNeeded > 0 ? `${inputs.deliverMonth} ay` : 'Gerek yok'}</span>
            </div>
            <div className="payment-item">
              <span className="payment-label">Aylık Son Ödeme</span>
              <span className="payment-value">{formatCurrency(results.monthlyPostDeliver)}</span>
              <span className="payment-period">{results.monthsRemaining} ay</span>
            </div>
          </div>
        </div>

        <div className="result-card chart-card">
          <h3>Ödeme Planı Grafiği</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ay" label={{ value: 'Ay', position: 'insideBottom', offset: -5 }} />
                <YAxis 
                  label={{ value: 'Tutar (₺)', angle: -90, position: 'insideLeft' }}
                  tickFormatter={(value) => (value / 1000).toFixed(0) + 'K'}
                />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), 'Tutar']}
                  labelFormatter={(label) => `${label}. Ay`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="birikimli" 
                  stroke="#007AFF" 
                  strokeWidth={3}
                  name="Birikimli Toplam"
                  dot={{ r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="tutar" 
                  stroke="#34C759" 
                  strokeWidth={2}
                  name="Aylık Ödeme"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="result-card details-card">
          <h3>Detaylı Bilgiler</h3>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Operasyon Sonrası Nakit</span>
              <span className="detail-value">{formatCurrency(results.cashAfterOperation)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Ön Ödeme Gereken</span>
              <span className="detail-value">{formatCurrency(results.deliverPrepaidNeeded)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Operasyon Oranı</span>
              <span className="detail-value">{formatPercentage(inputs.operationRate)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Teslimat Eşiği</span>
              <span className="detail-value">{formatPercentage(inputs.deliverThresholdPercent)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Toplam Vade</span>
              <span className="detail-value">{inputs.totalVadeMonths} ay</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Operasyon Ödemesi</span>
              <span className="detail-value">{inputs.operationPaidUpfront ? 'Peşin' : 'Finanse'}</span>
            </div>
          </div>
        </div>

        <div className="result-card schedule-card">
          <h3>Ödeme Takvimi</h3>
          <div className="schedule-table-container">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>Ay</th>
                  <th>Tutar</th>
                  <th>Birikimli</th>
                  <th>Tip</th>
                </tr>
              </thead>
              <tbody>
                {results.paymentSchedule.map((item, index) => (
                  <tr key={index} className={item.type === 'pre-delivery' ? 'pre-delivery' : 'post-delivery'}>
                    <td>{item.month}</td>
                    <td>{formatCurrency(item.amount)}</td>
                    <td>{formatCurrency(item.cumulative)}</td>
                    <td>
                      <span className={`payment-type ${item.type}`}>
                        {item.type === 'pre-delivery' ? 'Teslimat Öncesi' : 'Teslimat Sonrası'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CalculationResultDisplay