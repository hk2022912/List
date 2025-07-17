import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ChartWebView from '../../../components/ChartWebView';

const DailySummary = () => {
  const { selectedDate } = useRoute().params;
  const navigation = useNavigation();
  const [soilData, setSoilData] = useState(null);
  const [loading, setLoading] = useState(true);

  // 📌 Simulated saved data (can be expanded for more dates)
  const mockSummaryDataByDate = {
    '2025-01-01': {
      temperature: 29.2,
      ph: 6.4,
      nitrogen: 36,
      phosphorus: 25,
      potassium: 190,
    },
    '2025-01-02': {
      temperature: 33.1,
      ph: 5.8,
      nitrogen: 18,
      phosphorus: 12,
      potassium: 270,
    },
    // Default/fallback
    default: {
      temperature: 30,
      ph: 6.5,
      nitrogen: 30,
      phosphorus: 20,
      potassium: 200,
    },
  };

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const data = mockSummaryDataByDate[selectedDate] || mockSummaryDataByDate.default;
      setSoilData(data);
      setLoading(false);
    }, 1000);
  }, [selectedDate]);

  const generateSummary = (data) => {
    return [
      {
        label: '🌡 Temperature',
        status:
          data.temperature < 18 || data.temperature > 30
            ? 'Out of optimal range ❗'
            : 'Within healthy range ✅',
        color: data.temperature < 18 || data.temperature > 30 ? '#F8D7DA' : '#D4EDDA',
      },
      {
        label: '🧪 pH Level',
        status: data.ph < 6 || data.ph > 7.5 ? 'Imbalance ❗' : 'Healthy ✅',
        color: data.ph < 6 || data.ph > 7.5 ? '#FFF3CD' : '#D4EDDA',
      },
      {
        label: '🌱 Nitrogen',
        status:
          data.nitrogen < 20 || data.nitrogen > 50
            ? 'Needs adjustment ❗'
            : 'Ideal ✅',
        color: data.nitrogen < 20 || data.nitrogen > 50 ? '#F8D7DA' : '#D4EDDA',
      },
      {
        label: '🧬 Phosphorus',
        status:
          data.phosphorus < 15 || data.phosphorus > 30
            ? 'Not balanced ❗'
            : 'Good ✅',
        color: data.phosphorus < 15 || data.phosphorus > 30 ? '#FFF3CD' : '#D4EDDA',
      },
      {
        label: '⚡ Potassium',
        status:
          data.potassium < 100 || data.potassium > 250
            ? 'Outside optimal range ❗'
            : 'Fine ✅',
        color: data.potassium < 100 || data.potassium > 250 ? '#F8D7DA' : '#D4EDDA',
      },
    ];
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* 🔙 Back Button */}
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color="#4A6B3E" />
      </TouchableOpacity>

      {/* 📅 Date Title */}
      <Text style={styles.dateTitle}>
        <Ionicons name="calendar-outline" size={20} /> {selectedDate}
      </Text>

      {/* ⏳ Loading */}
      {loading || !soilData ? (
        <ActivityIndicator size="large" color="#4A6B3E" style={{ marginTop: 50 }} />
      ) : (
        <>
          {/* 📊 Chart */}
          <View style={styles.chartCard}>
            <ChartWebView sensorData={soilData} />
          </View>

          {/* 🧾 Summary List */}
          <Text style={styles.sectionTitle}>📊 Soil Health Summary</Text>
          {generateSummary(soilData).map((item, index) => (
            <View key={index} style={[styles.summaryBox, { backgroundColor: item.color }]}>
              <Text style={styles.summaryLabel}>{item.label}</Text>
              <Text style={styles.summaryStatus}>{item.status}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
};

export default DailySummary;

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 30,
    backgroundColor: '#F0F5F0',
    flexGrow: 1,
  },
  backBtn: {
    position: 'absolute',
    top: 45,
    left: 20,
    zIndex: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 6,
    elevation: 3,
  },
  dateTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#355E3B',
    textAlign: 'center',
    marginBottom: 25,
  },
  chartCard: {
    height: 260,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    elevation: 4,
    marginBottom: 25,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4A6B3E',
    marginBottom: 12,
  },
  summaryBox: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  summaryStatus: {
    fontSize: 14,
    color: '#555',
  },
});
