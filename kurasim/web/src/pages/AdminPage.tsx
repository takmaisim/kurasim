import React, { useState, useEffect } from 'react'
import { calculationService, Lead, Scenario } from '../services/calculationService'
import { exportLeadsToCSV } from '../utils/exportUtils'
import './AdminPage.css'

const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'leads' | 'scenarios'>('leads')
  const [leads, setLeads] = useState<Lead[]>([])
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = async () => {
    setIsLoading(true)
    setError('')

    try {
      if (activeTab === 'leads') {
        const leadsData = await calculationService.getLeads()
        setLeads(leadsData)
      } else {
        const scenariosData = await calculationService.getScenarios()
        setScenarios(scenariosData)
      }
    } catch (err: any) {
      setError('Veriler yüklenirken bir hata oluştu: ' + err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [activeTab])

  const handleDeleteLead = async (id: string) => {
    if (!window.confirm('Bu lead kaydını silmek istediğinizden emin misiniz?')) {
      return
    }

    try {
      await calculationService.deleteLead(id)
      setLeads(leads.filter(lead => lead._id !== id))
    } catch (err: any) {
      alert('Lead silinirken bir hata oluştu: ' + err.message)
    }
  }

  const handleDeleteScenario = async (id: string) => {
    if (!window.confirm('Bu senaryoyu silmek istediğinizden emin misiniz?')) {
      return
    }

    try {
      await calculationService.deleteScenario(id)
      setScenarios(scenarios.filter(scenario => scenario._id !== id))
    } catch (err: any) {
      alert('Senaryo silinirken bir hata oluştu: ' + err.message)
    }
  }

  const handleExportLeads = () => {
    exportLeadsToCSV(leads)
  }

  if (isLoading) {
    return (
      <div className="admin-page">
        <div className="container">
          <div className="loading">Yükleniyor...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Yönetim Paneli</h1>
          <p>Lead ve senaryo yönetimi</p>
        </div>

        <div className="admin-tabs">
          <button 
            className={`tab-button ${activeTab === 'leads' ? 'active' : ''}`}
            onClick={() => setActiveTab('leads')}
          >
            Leadler ({leads.length})
          </button>
          <button 
            className={`tab-button ${activeTab === 'scenarios' ? 'active' : ''}`}
            onClick={() => setActiveTab('scenarios')}
          >
            Senaryolar ({scenarios.length})
          </button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="admin-content">
          {activeTab === 'leads' ? (
            <div className="leads-section">
              <div className="section-header">
                <h2>Lead Listesi</h2>
                <button onClick={handleExportLeads} className="btn btn-success">
                  CSV Olarak İndir
                </button>
              </div>

              {leads.length === 0 ? (
                <div className="empty-state">
                  <p>Henüz lead kaydı bulunmuyor.</p>
                </div>
              ) : (
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ad</th>
                        <th>E-posta</th>
                        <th>Telefon</th>
                        <th>Şirket</th>
                        <th>Kaynak</th>
                        <th>Tarih</th>
                        <th>İşlemler</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leads.map(lead => (
                        <tr key={lead._id}>
                          <td>{lead.name}</td>
                          <td>
                            <a href={`mailto:${lead.email}`}>{lead.email}</a>
                          </td>
                          <td>{lead.phone || '-'}</td>
                          <td>{lead.company || '-'}</td>
                          <td>
                            <span className={`source-badge ${lead.source}`}>
                              {lead.source === 'web' ? 'Web' : 'Mobil'}
                            </span>
                          </td>
                          <td>
                            {new Date(lead.createdAt).toLocaleDateString('tr-TR')}
                          </td>
                          <td>
                            <button
                              onClick={() => handleDeleteLead(lead._id)}
                              className="btn btn-danger btn-sm"
                            >
                              Sil
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="scenarios-section">
              <div className="section-header">
                <h2>Kayıtlı Senaryolar</h2>
              </div>

              {scenarios.length === 0 ? (
                <div className="empty-state">
                  <p>Henüz kayıtlı senaryo bulunmuyor.</p>
                </div>
              ) : (
                <div className="scenarios-grid">
                  {scenarios.map(scenario => (
                    <div key={scenario._id} className="scenario-card">
                      <div className="scenario-header">
                        <h3>{scenario.name}</h3>
                        <span className="scenario-date">
                          {new Date(scenario.createdAt).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                      
                      <div className="scenario-details">
                        <div className="detail">
                          <span>Fiyat:</span>
                          <strong>{scenario.inputs.price.toLocaleString('tr-TR')} ₺</strong>
                        </div>
                        <div className="detail">
                          <span>Nakit:</span>
                          <strong>{scenario.inputs.totalCash.toLocaleString('tr-TR')} ₺</strong>
                        </div>
                        <div className="detail">
                          <span>Vade:</span>
                          <strong>{scenario.inputs.totalVadeMonths} ay</strong>
                        </div>
                        <div className="detail">
                          <span>Aylık Ödeme:</span>
                          <strong>
                            {scenario.results.monthlyPreDeliver > 0 
                              ? scenario.results.monthlyPreDeliver.toLocaleString('tr-TR')
                              : scenario.results.monthlyPostDeliver.toLocaleString('tr-TR')
                            } ₺
                          </strong>
                        </div>
                      </div>

                      <div className="scenario-actions">
                        <button
                          onClick={() => handleDeleteScenario(scenario._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminPage