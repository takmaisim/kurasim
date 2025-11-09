import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '../navigation/AppNavigator';
import { scenarioService, Scenario } from '../services/scenarioService';
import { formatCurrency } from '../utils/calculation';
import Icon from 'react-native-vector-icons/Ionicons';

type SavedScenariosScreenNavigationProp = StackNavigationProp<MainStackParamList, 'SavedScenarios'>;

const SavedScenariosScreen = () => {
  const navigation = useNavigation<SavedScenariosScreenNavigationProp>();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadScenarios = async () => {
    try {
      const data = await scenarioService.getScenarios();
      setScenarios(data);
    } catch (error: any) {
      Alert.alert('Hata', 'Senaryolar yüklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadScenarios();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadScenarios();
  };

  const handleDeleteScenario = (scenario: Scenario) => {
    Alert.alert(
      'Senaryoyu Sil',
      `"${scenario.name}" senaryosunu silmek istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await scenarioService.deleteScenario(scenario._id);
              setScenarios(scenarios.filter(s => s._id !== scenario._id));
              Alert.alert('Başarılı', 'Senaryo silindi');
            } catch (error: any) {
              Alert.alert('Hata', 'Senaryo silinirken bir hata oluştu');
            }
          },
        },
      ]
    );
  };

  const handleViewScenario = (scenario: Scenario) => {
    navigation.navigate('Result', {
      inputs: scenario.inputs,
      results: scenario.results,
      scenarioName: scenario.name,
    });
  };

  const renderScenarioItem = ({ item }: { item: Scenario }) => (
    <View style={styles.scenarioItem}>
      <TouchableOpacity
        style={styles.scenarioContent}
        onPress={() => handleViewScenario(item)}
      >
        <View style={styles.scenarioHeader}>
          <Text style={styles.scenarioName}>{item.name}</Text>
          <Text style={styles.scenarioDate}>
            {new Date(item.createdAt).toLocaleDateString('tr-TR')}
          </Text>
        </View>
        
        <View style={styles.scenarioDetails}>
          <Text style={styles.scenarioDetail}>
            Fiyat: {formatCurrency(item.inputs.price)}
          </Text>
          <Text style={styles.scenarioDetail}>
            Nakit: {formatCurrency(item.inputs.totalCash)}
          </Text>
          <Text style={styles.scenarioDetail}>
            Vade: {item.inputs.totalVadeMonths} ay
          </Text>
        </View>

        <View style={styles.scenarioResults}>
          <Text style={styles.scenarioResult}>
            Aylık Ödeme: {formatCurrency(item.results.monthlyPreDeliver || item.results.monthlyPostDeliver)}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteScenario(item)}
      >
        <Icon name="trash" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Senaryolar yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {scenarios.length === 0 ? (
        <View style={styles.centerContainer}>
          <Icon name="folder-open" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Henüz kayıtlı senaryonuz yok</Text>
          <Text style={styles.emptySubtext}>
            Yeni senaryo oluşturarak başlayın
          </Text>
        </View>
      ) : (
        <FlatList
          data={scenarios}
          renderItem={renderScenarioItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#007AFF']}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
  },
  scenarioItem: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    alignItems: 'center',
  },
  scenarioContent: {
    flex: 1,
  },
  scenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scenarioName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  scenarioDate: {
    fontSize: 12,
    color: '#666',
  },
  scenarioDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 8,
  },
  scenarioDetail: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  scenarioResults: {
    marginTop: 4,
  },
  scenarioResult: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
});

export default SavedScenariosScreen;