import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { utils, write } from 'xlsx';
import { CalculationInput, CalculationResult, PaymentScheduleItem } from '../services/scenarioService';
import { formatCurrency, formatPercentage } from './calculation';

/**
 * Generate PDF from calculation results
 */
export const generatePDF = async (
  scenarioName: string,
  inputs: CalculationInput,
  results: CalculationResult
): Promise<void> => {
  const htmlContent = generateHTMLContent(scenarioName, inputs, results);

  const { uri } = await Print.printToFileAsync({ html: htmlContent });
  
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `KuraSim - ${scenarioName}`,
    });
  }
};

/**
 * Generate Excel file from calculation results
 */
export const generateExcel = async (
  scenarioName: string,
  inputs: CalculationInput,
  results: CalculationResult
): Promise<void> => {
  // Create workbook
  const wb = utils.book_new();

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
  ];

  const summaryWs = utils.aoa_to_sheet(summaryData);
  utils.book_append_sheet(wb, summaryWs, 'Özet');

  // Payment schedule sheet
  const scheduleData = [
    ['Ay', 'Tutar', 'Birikimli', 'Tip'],
    ...results.paymentSchedule.map(item => [
      item.month,
      formatCurrency(item.amount),
      formatCurrency(item.cumulative),
      item.type === 'pre-delivery' ? 'Teslimat Öncesi' : 'Teslimat Sonrası'
    ])
  ];

  const scheduleWs = utils.aoa_to_sheet(scheduleData);
  utils.book_append_sheet(wb, scheduleWs, 'Ödeme Planı');

  // Generate file
  const wbout = write(wb, { type: 'base64', bookType: 'xlsx' });
  const uri = `${FileSystem.documentDirectory}${scenarioName}_${Date.now()}.xlsx`;
  
  await FileSystem.writeAsStringAsync(uri, wbout, {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: `KuraSim - ${scenarioName}`,
    });
  }
};

/**
 * Generate HTML content for PDF
 */
const generateHTMLContent = (
  scenarioName: string,
  inputs: CalculationInput,
  results: CalculationResult
): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>KuraSim - ${scenarioName}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .section { margin-bottom: 20px; }
        .section h2 { border-bottom: 2px solid #333; padding-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .summary { background-color: #f9f9f9; padding: 15px; border-radius: 5px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>KuraSim Hesaplama Sonucu</h1>
        <h2>${scenarioName}</h2>
      </div>

      <div class="section">
        <h2>Giriş Değerleri</h2>
        <div class="summary">
          <p><strong>Toplam Fiyat:</strong> ${formatCurrency(inputs.price)}</p>
          <p><strong>Mevcut Nakit:</strong> ${formatCurrency(inputs.totalCash)}</p>
          <p><strong>Operasyon Oranı:</strong> ${formatPercentage(inputs.operationRate)}</p>
          <p><strong>Teslimat Ayı:</strong> ${inputs.deliverMonth}. Ay</p>
          <p><strong>Teslimat Eşiği:</strong> ${formatPercentage(inputs.deliverThresholdPercent)}</p>
          <p><strong>Toplam Vade:</strong> ${inputs.totalVadeMonths} Ay</p>
          <p><strong>Operasyon Ödemesi:</strong> ${inputs.operationPaidUpfront ? 'Peşin' : 'Finanse'}</p>
        </div>
      </div>

      <div class="section">
        <h2>Hesaplama Sonuçları</h2>
        <div class="summary">
          <p><strong>Teslimat Hedefi:</strong> ${formatCurrency(results.deliverTarget)}</p>
          <p><strong>Operasyon Sonrası Nakit:</strong> ${formatCurrency(results.cashAfterOperation)}</p>
          <p><strong>Ön Ödeme Gereken:</strong> ${formatCurrency(results.deliverPrepaidNeeded)}</p>
          <p><strong>Aylık Ön Ödeme:</strong> ${formatCurrency(results.monthlyPreDeliver)}</p>
          <p><strong>Finanse Edilen Tutar:</strong> ${formatCurrency(results.financedAmount)}</p>
          <p><strong>Kalan Ay:</strong> ${results.monthsRemaining}</p>
          <p><strong>Aylık Son Ödeme:</strong> ${formatCurrency(results.monthlyPostDeliver)}</p>
        </div>
      </div>

      <div class="section">
        <h2>Ödeme Planı</h2>
        <table>
          <thead>
            <tr>
              <th>Ay</th>
              <th>Tutar</th>
              <th>Birikimli</th>
              <th>Tip</th>
            </tr>
          </thead>
          <tbody>
            ${results.paymentSchedule.map(item => `
              <tr>
                <td>${item.month}</td>
                <td>${formatCurrency(item.amount)}</td>
                <td>${formatCurrency(item.cumulative)}</td>
                <td>${item.type === 'pre-delivery' ? 'Teslimat Öncesi' : 'Teslimat Sonrası'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="footer">
        <p><em>Oluşturulma Tarihi: ${new Date().toLocaleDateString('tr-TR')}</em></p>
      </div>
    </body>
    </html>
  `;
};