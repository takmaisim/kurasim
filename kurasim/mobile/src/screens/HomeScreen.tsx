import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../contexts/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons';

type HomeScreenNavigationProp = StackNavigationProp<MainStackParamList, 'Home'>;

const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { user } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hoş geldiniz, {user?.name}!</Text>
        <Text style={styles.subtitle}>
          KuraSim ile finansman planınızı oluşturun
        </Text>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('NewScenario')}
        >
          <View style={styles.quickActionIcon}>
            <Icon name="calculator" size={32} color="#007AFF" />
          </View>
          <Text style={styles.quickActionText}>Yeni Senaryo</Text>
          <Text style={styles.quickActionSubtext}>Hesaplama yap</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('SavedScenarios')}
        >
          <View style={styles.quickActionIcon}>
            <Icon name="folder" size={32} color="#34C759" />
          </View>
          <Text style={styles.quickActionText}>Kayıtlı Senaryolar</Text>
          <Text style={styles.quickActionSubtext}>Geçmiş hesaplamalar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.features}>
        <Text style={styles.sectionTitle}>Özellikler</Text>
        
        <View style={styles.featureGrid}>
          <View style={styles.featureCard}>
            <Icon name="trending-up" size={24} color="#007AFF" />
            <Text style={styles.featureCardTitle}>Finansman Hesaplama</Text>
            <Text style={styles.featureCardText}>
              En uygun finansman planını belirleyin
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Icon name="calendar" size={24} color="#FF9500" />
            <Text style={styles.featureCardTitle}>Ödeme Planı</Text>
            <Text style={styles.featureCardText}>
              Aylık ödeme planınızı görün
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Icon name="download" size={24} color="#34C759" />
            <Text style={styles.featureCardTitle}>Export</Text>
            <Text style={styles.featureCardText}>
              PDF ve Excel olarak kaydedin
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Icon name="cloud" size={24} color="#AF52DE" />
            <Text style={styles.featureCardTitle}>Bulut Kayıt</Text>
            <Text style={styles.featureCardText}>
              Senaryolarınızı kaydedin
            </Text>
          </View>
        </View>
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
    paddingTop: 40,
    backgroundColor: '#f8f9fa',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  quickAction: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionIcon: {
    marginBottom: 10,
  },
  quickActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  quickActionSubtext: {
    fontSize: 12,
    color: '#666',
  },
  features: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  featureCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 15,
  },
  featureCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
    marginBottom: 5,
  },
  featureCardText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
});

export default HomeScreen;