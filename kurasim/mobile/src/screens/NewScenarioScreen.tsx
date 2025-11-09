import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '../navigation/AppNavigator';
import { calculateKurasiz, CalculationError } from '../utils/calculation';
import { scenarioService, CalculationInput } from '../services/scenarioService';

type NewScenarioScreenNavigationProp = StackNavigationProp<MainStackParamList, 'NewScenario'>;

const NewScenarioScreen = () => {
  const navigation = useNavigation<NewScenarioScreenNavigationProp>();
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [scenarioName, setScenarioName] = useState('');
  const [price, setPrice] = useState('');
  const [totalCash, setTotalCash] = useState('');
  const [operationRate, setOperationRate] = useState('5');
  const [deliverMonth, setDeliverMonth] = useState('6');
  const [deliverThresholdPercent, setDeliverThresholdPercent] = useState('40');
  const [totalVadeMonths, setTotalVadeMonths] = useState('24');
  const [operationPaidUpfront, setOperationPaidUpfront] = useState(true);

  const validateForm = (): boolean => {
    if (!scenarioName.trim()) {
      Alert.alert('Hata', 'Lütfen senaryo adını girin');
      return false;
    }

    const numericFields = [
      { value: price, name: 'Toplam Fiyat', min: 1 },
      { value: totalCash, name: 'Mevcut Nakit', min: 0 },
      { value: operationRate, name: 'Operasyon Oranı', min: 0, max: 100 },
      { value: deliverMonth, name: 'Teslimat Ayı', min: 1 },
      { value: deliverThresholdPercent, name: 'Teslimat Eşiği', min: 0, max: 100 },
      { value: totalVadeMonths, name: 'Toplam Vade', min: 1 },
    ];

    for (const field of numericFields) {
      const value = parseFloat(field.value);
      if (isNaN(value) || value < (field.min || 0) || (field.max && value > field.max)) {
        Alert.alert('Hata', `${field.name} geçerli bir değer olmalıdır`);
        return false;
      }
    }

    if (parseInt(deliverMonth) >= parseInt(totalVadeMonths)) {
      Alert.alert('Hata', 'Teslimat ayı toplam vadeden küçük olmalıdır');
      return false;
    }

    return true;
  };

  const handleCalculate = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const inputs: CalculationInput = {
        price: parseFloat(price),
        totalCash: parseFloat(totalCash),
        operationRate: parseFloat(operationRate),
        deliverMonth: parseInt(deliverMonth),
        deliverThresholdPercent: parseFloat(deliverThresholdPercent),
        totalVadeMonths: parseInt(totalVadeMonths),
        operationPaidUpfront,
      };

      // First calculate locally for immediate feedback
      const localResults = calculateKurasiz(inputs);

      // Then verify with server
      const serverResponse = await scenarioService.calculate(inputs);

      navigation.navigate('Result', {
        inputs,
        results: serverResponse.results,
        scenarioName,
      });
    } catch (error: any) {
      if (error instanceof CalculationError) {
        Alert.alert('Hesaplama Hatası', error.message);
      } else {
        Alert.alert('Hata', error.message || 'Hesaplama sırasında bir hata oluştu');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Yeni Senaryo</Text>
          <Text style={styles.subtitle}>Finansman hesaplaması için değerleri girin</Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Senaryo Adı (örn: Ev Almak)"
              value={scenarioName}
              onChangeText={setScenarioName}
            />

            <TextInput
              style={styles.input}
              placeholder="Toplam Fiyat (₺)"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Mevcut Nakit (₺)"
              value={totalCash}
              onChangeText={setTotalCash}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Operasyon Oranı (%)"
              value={operationRate}
              onChangeText={setOperationRate}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Teslimat Ayı"
              value={deliverMonth}
              onChangeText={setDeliverMonth}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Teslimat Eşiği (%)"
              value={deliverThresholdPercent}
              onChangeText={setDeliverThresholdPercent}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.input}
              placeholder="Toplam Vade (Ay)"
              value={totalVadeMonths}
              onChangeText={setTotalVadeMonths}
              keyboardType="numeric"
            />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Operasyon Ücreti Peşin Ödensin</Text>
              <Switch
                value={operationPaidUpfront}
                onValueChange={setOperationPaidUpfront}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={operationPaidUpfront ? '#007AFF' : '#f4f3f4'}
              />
            </View>

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleCalculate}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? 'Hesaplanıyor...' : 'Hesapla'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default NewScenarioScreen;