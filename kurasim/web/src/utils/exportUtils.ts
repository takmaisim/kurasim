import { utils, write } from 'xlsx'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { CalculationInput, CalculationResult } from '../services/calculationService'
import { formatCurrency, formatPercentage } from './calculation'

/**
 * Generate PDF from calculation results
 */
export const generatePDF = async (element: HTMLElement, filename: string): Promise<void> => {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  })

  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF('p', 'mm', 'a4')
  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
  pdf.save(`${filename}.pdf`)
}

/**
 * Generate Excel file from calculation results
 */
export const generateExcel = (
  scenarioName: string,
  inputs: CalculationInput,
  results: CalculationResult
): void => {
  // Create workbook
  const wb = utils.book_new()

  // Summary sheet
  const summaryData = [
    ['KuraSim Hesaplama Sonucu', ''],
    ['Senaryo Adı', scenarioName],
    [''],
    ['Giriş Değerleri', ''],
    ['Toplam Fiyat', formatCurrency(inputs.price)],
    ['Mevcut Nakit', formatCurrency(inputs.totalCash)],
    ['Operasyon Oranı', formatPercentage(inputs.operationRate)],
    ['Teslimat Ayı', `${inputs.deliverMonth}. Ay`],
    ['Teslimat Eşiği', formatPercentage(inputs.deliverThresholdPercent)],
    ['Toplam Vade', `${inputs.totalVadeMonths} Ay`],
    ['Operasyon Ödemesi', inputs.operationPaidUpfront ? 'Peşin' : 'Finanse'],
    [''],
    ['Hesaplama Sonuçları', ''],
    ['Teslimat Hedefi', formatCurrency(results.deliverTarget)],
    ['Operasyon Sonrası Nakit', formatCurrency(results.cashAfterOperation)],
    ['Ön Ödeme Gereken', formatCurrency(results.deliverPrepaidNeeded)],
    ['Aylık Ön Ödeme', formatCurrency(results.monthlyPreDeliver)],
    ['Finanse Edilen Tutar', formatCurrency(results.financedAmount)],
    ['Kalan Ay', results.monthsRemaining],
    ['Aylık Son Ödeme', formatCurrency(results.monthlyPostDeliver)],
  ]

  const summaryWs = utils.aoa_to_sheet(summaryData)
  utils.book_append_sheet(wb, summaryWs, 'Özet')

  // Payment schedule sheet
  const scheduleData = [
    ['Ay', 'Tutar', 'Birikimli', 'Tip'],
    ...results.paymentSchedule.map(item => [
      item.month,
      formatCurrency(item.amount),
      formatCurrency(item.cumulative),
      item.type === 'pre-delivery' ? 'Teslimat Öncesi' : 'Teslimat Sonrası'
    ])
  ]

  const scheduleWs = utils.aoa_to_sheet(scheduleData)
  utils.book_append_sheet(wb, scheduleWs, 'Ödeme Planı')

  // Generate and download file
  writeFile(wb, `${scenarioName}_${Date.now()}.xlsx`)
}

/**
 * Export leads to CSV
 */
export const exportLeadsToCSV = (leads: any[]): void => {
  const headers = ['Ad', 'E-posta', 'Telefon', 'Şirket', 'Kaynak', 'Tarih']
  const csvData = [
    headers,
    ...leads.map(lead => [
      lead.name,
      lead.email,
      lead.phone || '',
      lead.company || '',
      lead.source,
      new Date(lead.createdAt).toLocaleDateString('tr-TR')
    ])
  ]

  const csvContent = csvData.map(row => row.map(field => `"${field}"`).join(',')).join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `leads_${Date.now()}.csv`)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Helper function to write Excel file
const writeFile = (wb: any, filename: string) => {
  write(wb, { bookType: 'xlsx', type: 'array' }).then((xlsxData) => {
    const blob = new Blob([xlsxData], { type: 'application/octet-stream' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    
    link.href = url
    link.download = filename
    link.click()
    
    setTimeout(() => URL.revokeObjectURL(url), 100)
  })
}