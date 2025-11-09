import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../contexts/AuthContext';
import { scenarioService } from '../services/scenarioService';
import { formatCurrency, formatPercentage } from '../utils/calculation';
import { generatePDF, generateExcel } from '../utils/exportUtils';
import Icon from 'react-native-vector-icons/Ionicons';

type ResultScreenRouteProp = RouteProp<MainStackParamList, 'Result'>;
type ResultScreenNavigationProp = StackNavigationProp<MainStackParamList, 'Result'>;

const ResultScreen = () => {
  const route = useRoute<ResultScreenRouteProp>();
  const navigation = useNavigation<ResultScreenNavigationProp>();
  const { user } = useAuth();

  const { inputs, results, scenarioName } = route.params;
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleSaveScenario = async () => {
    if (!user) {
      Alert.alert('Hata', 'Senaryoyu kaydetmek için giriş yapmalısınız');
      return;
    }

    setIsSaving(true);
    try {
      await scenarioService.saveScenario(scenarioName, inputs, results);
      Alert.alert('Başarılı', 'Senaryo başarıyla kaydedildi');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Senaryo kaydedilirken bir hata oluştu');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await generatePDF(scenarioName, inputs, results);
    } catch (error: any) {
      Alert.alert('Hata', 'PDF oluşturulurken bir hata oluştu');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      await generateExcel(scenarioName, inputs, results);
    } catch (error: any) {
      Alert.alert('Hata', 'Excel dosyası oluşturulurken bir hata oluştu');
    } finally {
      setIsExporting(false);
    }
  };

  const renderPaymentSchedule = () => {
    return results.paymentSchedule.map((item, index) => (
      <View key={index} style={styles.scheduleItem}>
        <Text style={styles.scheduleMonth}>{item.month}. Ay</Text>
        <Text style={styles.scheduleAmount}>{formatCurrency(item.amount)}</Text>
        <Text style={styles.scheduleCumulative}>{formatCurrency(item.cumulative)}</Text>
        <View style={[
          styles.scheduleType,
          { backgroundColor: item.type === 'pre-delivery' ? '#007AFF' : '#34C759' }
        ]}>
          <Text style={styles.scheduleTypeText}>
            {item.type === 'pre-delivery' ? 'Ön' : 'Son'}
          </Text>
        </View>
      </View>
    ));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{scenarioName}</Text>
        <Text style={styles.subtitle}>Hesaplama Sonuçları</Text>
      </View>

      <View style={styles.results}>
        <View style={styles.resultSection}>
          <Text style={styles.sectionTitle}>Giriş Değerleri</Text>
          <View style={styles.resultGrid}>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Toplam Fiyat</Text>
              <Text style={styles.resultValue}>{formatCurrency(inputs.price)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Mevcut Nakit</Text>
              <Text style={styles.resultValue}>{formatCurrency(inputs.totalCash)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Operasyon Oranı</Text>
              <Text style={styles.resultValue}>{formatPercentage(inputs.operationRate)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Teslimat Ayı</Text>
              <Text style={styles.resultValue}>{inputs.deliverMonth}. Ay</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Teslimat Eşiği</Text>
              <Text style={styles.resultValue}>{formatPercentage(inputs.deliverThresholdPercent)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Toplam Vade</Text>
              <Text style={styles.resultValue}>{inputs.totalVadeMonths} Ay</Text>
            </View>
          </View>
        </View>

        <View style={styles.resultSection}>
          <Text style={styles.sectionTitle}>Hesaplama Sonuçları</Text>
          <View style={styles.resultGrid}>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Teslimat Hedefi</Text>
              <Text style={styles.resultValue}>{formatCurrency(results.deliverTarget)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Operasyon Sonrası Nakit</Text>
              <Text style={styles.resultValue}>{formatCurrency(results.cashAfterOperation)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Ön Ödeme Gereken</Text>
              <Text style={styles.resultValue}>{formatCurrency(results.deliverPrepaidNeeded)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Aylık Ön Ödeme</Text>
              <Text style={styles.resultValue}>{formatCurrency(results.monthlyPreDeliver)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Finanse Edilen Tutar</Text>
              <Text style={styles.resultValue}>{formatCurrency(results.financedAmount)}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Kalan Ay</Text>
              <Text style={styles.resultValue}>{results.monthsRemaining}</Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Aylık Son Ödeme</Text>
              <Text style={styles.resultValue}>{formatCurrency(results.monthlyPostDeliver)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.resultSection}>
          <Text style={styles.sectionTitle}>Ödeme Planı</Text>
          <View style={styles.scheduleHeader}>
            <Text style={styles.scheduleHeaderText}>Ay</Text>
            <Text style={styles.scheduleHeaderText}>Tutar</Text>
            <Text style={styles.scheduleHeaderText}>Birikimli</Text>
            <Text style={styles.scheduleHeaderText}>Tip</Text>
          </View>
          {renderPaymentSchedule()}
        </View>
      </View>

      <View style={styles.actions}>
        {user && (
          <TouchableOpacity
            style={[styles.actionButton, styles.saveButton]}
            onPress={handleSaveScenario}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="save" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Kaydet</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.actionButton, styles.pdfButton]}
          onPress={handleExportPDF}
          disabled={isExporting}
        >
          {isExporting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="document-text" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>PDF</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.excelButton]}
          onPress={handleExportExcel}
          disabled={isExporting}
        >
          {isExporting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="document" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Excel</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  results: {
    padding: 20,
  },
  resultSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
    paddingBottom: 5,
  },
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  resultItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  resultLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  resultValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 10,
  },
  scheduleHeaderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  scheduleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  scheduleMonth: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  scheduleAmount: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  scheduleCumulative: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  scheduleType: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flex: 0.5,
  },
  scheduleTypeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    gap: 8,
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  pdfButton: {
    backgroundColor: '#FF3B30',
  },
  excelButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ResultScreen;