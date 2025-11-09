import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { calculationService } from '../services/calculationService'
import './LeadForm.css'

interface LeadFormProps {
  onClose: () => void
  onSubmitted: () => void
  source: 'web' | 'mobile'
}

interface LeadFormData {
  name: string
  email: string
  phone: string
  company: string
  message: string
  consent: boolean
}

const LeadForm: React.FC<LeadFormProps> = ({ onClose, onSubmitted, source }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<LeadFormData>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (data: LeadFormData) => {
    if (!data.consent) {
      alert('Devam edebilmek için gizlilik politikasını kabul etmelisiniz.')
      return
    }

    setIsSubmitting(true)
    try {
      await calculationService.createLead({
        ...data,
        source
      })
      onSubmitted()
    } catch (error) {
      console.error('Lead submission error:', error)
      alert('Form gönderilirken bir hata oluştu. Lütfen tekrar deneyin.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="lead-form-overlay">
      <div className="lead-form-modal">
        <div className="lead-form-header">
          <h3>Daha Fazla Bilgi Alın</h3>
          <p>Size özel finansman çözümleri için iletişime geçelim</p>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="lead-form">
          <div className="form-group">
            <label className="form-label">Ad Soyad *</label>
            <input
              type="text"
              className="form-control"
              {...register('name', { required: 'Ad soyad gereklidir' })}
            />
            {errors.name && <span className="error-text">{errors.name.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">E-posta *</label>
            <input
              type="email"
              className="form-control"
              {...register('email', { 
                required: 'E-posta gereklidir',
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: 'Geçerli bir e-posta adresi girin'
                }
              })}
            />
            {errors.email && <span className="error-text">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Telefon</label>
            <input
              type="tel"
              className="form-control"
              {...register('phone')}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Şirket</label>
            <input
              type="text"
              className="form-control"
              {...register('company')}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mesaj</label>
            <textarea
              className="form-control"
              rows={3}
              {...register('message')}
              placeholder="Özel ihtiyaçlarınız veya sorularınız..."
            />
          </div>

          <div className="form-group consent-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                {...register('consent', { required: 'Gizlilik politikasını kabul etmelisiniz' })}
              />
              <span className="checkmark"></span>
              <span className="consent-text">
                <a href="#privacy" target="_blank">Gizlilik politikasını</a> okudum ve kabul ediyorum. 
                Kişisel verilerimin işlenmesine onay veriyorum.
              </span>
            </label>
            {errors.consent && <span className="error-text">{errors.consent.message}</span>}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LeadForm