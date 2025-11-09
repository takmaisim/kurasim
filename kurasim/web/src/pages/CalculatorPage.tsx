import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { calculationService, CalculationInput, CalculationResult } from '../services/calculationService'
import { calculateKurasiz, CalculationError, formatCurrency, formatPercentage } from '../utils/calculation'
import { generatePDF, generateExcel } from '../utils/exportUtils'
import CalculationResultDisplay from '../components/CalculationResultDisplay'
import LeadForm from '../components/LeadForm'
import './CalculatorPage.css'

interface CalculatorForm {
  scenarioName: string
  price: string
  totalCash: string
  operationRate: string
  deliverMonth: string
  deliverThresholdPercent: string
  totalVadeMonths: string
  operationPaidUpfront: boolean
}

const CalculatorPage: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<CalculatorForm>({
    defaultValues: {
      scenarioName: 'Ev Almak',
      price: '1000000',
      totalCash: '200000',
      operationRate: '5',
      deliverMonth: '6',
      deliverThresholdPercent: '40',
      totalVadeMonths: '24',
      operationPaidUpfront: true
    }
  })

  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<{ inputs: CalculationInput; results: CalculationResult } | null>(null)
  const [error, setError] = useState<string>('')
  const [showLeadForm, setShowLeadForm] = useState(false)

  const operationPaidUpfront = watch('operationPaidUpfront')

  const onSubmit = async (data: CalculatorForm) => {
    setIsLoading(true)
    setError('')

    try {
      const inputs: CalculationInput = {
        price: parseFloat(data.price),
        totalCash: parseFloat(data.totalCash),
        operationRate: parseFloat(data.operationRate),
        deliverMonth: parseInt(data.deliverMonth),
        deliverThresholdPercent: parseFloat(data.deliverThresholdPercent),
        totalVadeMonths: parseInt(data.totalVadeMonths),
        operationPaidUpfront: data.operationPaidUpfront
      }

      // Validate locally first
      const localResults = calculateKurasiz(inputs)

      // Then verify with server
      const serverResponse = await calculationService.calculate(inputs)

      setResults({
        inputs,
        results: serverResponse.results
      })

      // Show lead form for new users
      if (!localStorage.getItem('kurasim_lead_submitted')) {
        setShowLeadForm(true)
      }
    } catch (err: any) {
      if (err instanceof CalculationError) {
        setError(err.message)
      } else {
        setError('Hesaplama sırasında bir hata oluştu: ' + err.message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportPDF = async () => {
    if (!results) return
    const element = document.getElementById('calculation-results')
    if (element) {
      await generatePDF(element, `KuraSim_${results.inputs.scenarioName || 'Hesaplama'}`)
    }
  }

  const handleExportExcel = () => {
    if (!results) return
    generateExcel(
      results.inputs.scenarioName || 'Hesaplama',
      results.inputs,
      results.results
    )
  }

  const handleLeadSubmitted = () => {
    setShowLeadForm(false)
    localStorage.setItem('kurasim_lead_submitted', 'true')
  }

  return (
    <div className="calculator-page">
      <div className="container">
        <div className="page-header">
          <h1>Finansman Hesaplama Aracı</h1>
          <p>Kurasız ve erken teslimat için optimal finansman planınızı oluşturun</p>
        </div>

        <div className="calculator-layout">
          <div className="calculator-form-section">
            <form onSubmit={handleSubmit(onSubmit)} className="calculator-form">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Senaryo Adı</label>
                  <input
                    type="text"
                    className="form-control"
                    {...register('scenarioName', { required: 'Senaryo adı gereklidir' })}
                  />
                  {errors.scenarioName && (
                    <span className="error-text">{errors.scenarioName.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Toplam Fiyat (₺)</label>
                  <input
                    type="number"
                    className="form-control"
                    {...register('price', { 
                      required: 'Fiyat gereklidir',
                      min: { value: 1, message: 'Fiyat 0\'dan büyük olmalıdır' }
                    })}
                  />
                  {errors.price && (
                    <span className="error-text">{errors.price.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Mevcut Nakit (₺)</label>
                  <input
                    type="number"
                    className="form-control"
                    {...register('totalCash', { 
                      required: 'Nakit miktarı gereklidir',
                      min: { value: 0, message: 'Nakit negatif olamaz' }
                    })}
                  />
                  {errors.totalCash && (
                    <span className="error-text">{errors.totalCash.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Operasyon Oranı (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    {...register('operationRate', { 
                      required: 'Operasyon oranı gereklidir',
                      min: { value: 0, message: 'Oran 0\'dan küçük olamaz' },
                      max: { value: 100, message: 'Oran 100\'den büyük olamaz' }
                    })}
                  />
                  {errors.operationRate && (
                    <span className="error-text">{errors.operationRate.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Teslimat Ayı</label>
                  <input
                    type="number"
                    className="form-control"
                    {...register('deliverMonth', { 
                      required: 'Teslimat ayı gereklidir',
                      min: { value: 1, message: 'Ay 1\'den küçük olamaz' }
                    })}
                  />
                  {errors.deliverMonth && (
                    <span className="error-text">{errors.deliverMonth.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Teslimat Eşiği (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control"
                    {...register('deliverThresholdPercent', { 
                      required: 'Teslimat eşiği gereklidir',
                      min: { value: 0, message: 'Eşik 0\'dan küçük olamaz' },
                      max: { value: 100, message: 'Eşik 100\'den büyük olamaz' }
                    })}
                  />
                  {errors.deliverThresholdPercent && (
                    <span className="error-text">{errors.deliverThresholdPercent.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Toplam Vade (Ay)</label>
                  <input
                    type="number"
                    className="form-control"
                    {...register('totalVadeMonths', { 
                      required: 'Toplam vade gereklidir',
                      min: { value: 1, message: 'Vade 1\'den küçük olamaz' }
                    })}
                  />
                  {errors.totalVadeMonths && (
                    <span className="error-text">{errors.totalVadeMonths.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Operasyon Ödemesi</label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        value="true"
                        {...register('operationPaidUpfront')}
                      />
                      <span className="radio-text">Peşin Ödensin</span>
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        value="false"
                        {...register('operationPaidUpfront')}
                      />
                      <span className="radio-text">Finanse Edilsin</span>
                    </label>
                  </div>
                </div>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary btn-lg calculate-button"
                disabled={isLoading}
              >
                {isLoading ? 'Hesaplanıyor...' : 'Hesapla'}
              </button>
            </form>
          </div>

          <div className="calculator-results-section">
            {results ? (
              <div id="calculation-results">
                <CalculationResultDisplay 
                  inputs={results.inputs}
                  results={results.results}
                  scenarioName={watch('scenarioName')}
                />
                
                <div className="export-actions">
                  <button onClick={handleExportPDF} className="btn btn-secondary">
                    PDF Olarak İndir
                  </button>
                  <button onClick={handleExportExcel} className="btn btn-success">
                    Excel Olarak İndir
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-results">
                <div className="empty-icon">📊</div>
                <h3>Hesaplama Sonuçları</h3>
                <p>Formu doldurup hesapla butonuna tıklayarak finansman planınızı görüntüleyin.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showLeadForm && (
        <LeadForm 
          onClose={() => setShowLeadForm(false)}
          onSubmitted={handleLeadSubmitted}
          source="web"
        />
      )}
    </div>
  )
}

export default CalculatorPage