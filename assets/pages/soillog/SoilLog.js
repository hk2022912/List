import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export default function SoilLog() {
  const navigation = useNavigation();
  const ws = useRef(null);
  const [latestData, setLatestData] = useState(null);

  const handleDayPress = (day) => {
    navigation.navigate('DailySummary', { selectedDate: day.dateString });
  };

  useEffect(() => {
    ws.current = new WebSocket('ws://192.168.1.5:8000/ws/soil/'); // Change IP as needed

    ws.current.onopen = () => console.log('✅ SoilLog WebSocket connected');

    ws.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'send_sensor_data') {
          setLatestData(message.data);
        }
      } catch (error) {
        console.error('WebSocket parse error:', error);
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error.message);
    };

    ws.current.onclose = () => {
      console.log('🔌 SoilLog WebSocket closed');
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color="#4A6B3E" />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.headerText}>🌿 Soil Log Calendar</Text>
      </View>

      {/* Calendar */}
      <View style={styles.calendarCard}>
        <Calendar
          onDayPress={handleDayPress}
          theme={{
            selectedDayBackgroundColor: '#4A6B3E',
            selectedDayTextColor: '#fff',
            todayTextColor: '#4A6B3E',
            arrowColor: '#4A6B3E',
            textSectionTitleColor: '#4A6B3E',
            textMonthFontWeight: 'bold',
            textMonthFontSize: 18,
          }}
          style={styles.calendar}
        />
      </View>

      {/* Real-Time Data Preview */}
      {latestData && (
        <View style={styles.previewCard}>
          <Text style={styles.previewTitle}>📡 Latest Real-Time Data</Text>
          <Text style={styles.previewText}>🌡 Temp: {latestData.temperature}°C</Text>
          <Text style={styles.previewText}>🧪 pH: {latestData.ph}</Text>
          <Text style={styles.previewText}>🌱 N: {latestData.nitrogen} | 🧬 P: {latestData.phosphorus} | ⚡ K: {latestData.potassium}</Text>
        </View>
      )}

      {/* Info Box */}
      <View style={styles.legendContainer}>
        <Ionicons name="information-circle-outline" size={20} color="#4A6B3E" />
        <Text style={styles.legendText}>
          Tap on any date to view the complete summary and chart for that day.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1FBEA',
    paddingTop: 5,
  },
  backBtn: {
    position: 'absolute',
    top: 30,
    left: 20,
    zIndex: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 6,
    elevation: 3,
  },
  headerContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#CDEAC0',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 5,
  
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#355E3B',
    textAlign: 'center',
  },
  calendarCard: {
    marginHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    elevation: 5,
    padding: 10,
  },
  calendar: {
    borderRadius: 12,
  },
  previewCard: {
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 14,
    elevation: 3,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    color: '#4A6B3E',
  },
  previewText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 3,
  },
  legendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 25,
    padding: 10,
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
  },
  legendText: {
    marginLeft: 10,
    color: '#4A6B3E',
    fontSize: 14,
    flex: 1,
    flexWrap: 'wrap',
  },
});
