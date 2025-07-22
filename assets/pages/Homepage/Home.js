import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ChartWebView from '../../../components/ChartWebView';

const getConditionColor = (value, type) => {
  const thresholds = {
    temperature: { good: [18, 30], warning: [15, 35] },
    ph: { good: [6, 7.5], warning: [5.5, 8] },
    nitrogen: { good: [20, 50], warning: [10, 60] },
    phosphorus: { good: [15, 30], warning: [10, 40] },
    potassium: { good: [100, 250], warning: [80, 300] },
  };

  const range = thresholds[type];
  if (!range) return '#ccc';

  if (value >= range.good[0] && value <= range.good[1]) return '#B7E4C7';
  if (value >= range.warning[0] && value <= range.warning[1]) return '#FFF3B0';
  return '#F8D7DA';
};

const Home = ({ route, navigation }) => {
  const { user } = route.params || {};
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [soilData, setSoilData] = useState(null);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://192.168.1.2:8000/ws/soil/');

    ws.current.onopen = () => console.log('🌐 WebSocket connected');

    ws.current.onmessage = (e) => {
      try {
        const message = JSON.parse(e.data);
        if (message.type === 'send_sensor_data') {
          setSoilData(message.data);
        }
      } catch (error) {
        console.error('❌ Failed to parse message:', error);
      }
    };

    ws.current.onerror = (e) => console.error('❌ WebSocket error:', e.message);
    ws.current.onclose = () => console.log('🔌 WebSocket disconnected');

    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    return () => ws.current?.close();
  }, []);

  useEffect(() => {
    if (soilData) {
      fetch('http://192.168.1.2:8000/api/store-reading/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(soilData),
      }).catch(err => console.error("Sensor Store Error", err));
    }
  }, [soilData]);

  const rotateInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderDataBox = (label, value, unit, type, icon, onPress) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.individualBox, { backgroundColor: getConditionColor(value, type) }]}
    >
      <Text style={styles.dataText}>
        {icon} {label}: {value}{unit}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../../images/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Chart</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.notificationIcon}>
          <Ionicons name="notifications-outline" size={24} color="#4A6B3E" />
        </TouchableOpacity>
      </View>

      <ChartWebView sensorData={soilData} />

      <View style={styles.statusHeader}>
        <Text style={styles.liveTitle}>Soil Health Status</Text>
        <TouchableOpacity onPress={() => navigation.navigate('SoilLog')} style={styles.summaryButton}>
          <Text style={styles.summaryButtonText}>Summary Status</Text>
        </TouchableOpacity>
      </View>

      {soilData ? (
        <View style={styles.readingsContainer}>
          {renderDataBox('Temperature', soilData.temperature, '°C', 'temperature', '🌡', () => alert('Temperature details'))}
          {renderDataBox('pH Level', soilData.ph, '', 'ph', '🧪', () => alert('pH details'))}
          {renderDataBox('Nitrogen 👎', soilData.nitrogen, '', 'nitrogen', '🌱', () => alert('Nitrogen details'))}
          {renderDataBox('Phosphorus (P)', soilData.phosphorus, '', 'phosphorus', '🧬', () => alert('Phosphorus details'))}
          {renderDataBox('Potassium (K)', soilData.potassium, '', 'potassium', '⚡', () => alert('Potassium details'))}
        </View>
      ) : (
        <Text style={styles.waitingText}>Waiting for live data...</Text>
      )}

      <View style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="home-outline" size={22} color="#999" />
          <Text style={[styles.menuText, { color: '#999' }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person-outline" size={22} color="#4A6B3E" />
          <Text style={styles.menuText}>Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate('Map')}>
          <Ionicons name="map-outline" size={22} color="#4A6B3E" />
          <Text style={styles.menuText}>Map</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate('Guide')}>
          <Ionicons name="book-outline" size={22} color="#4A6B3E" />
          <Text style={styles.menuText}>Guide</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate('SoilLog')}>
          <Ionicons name="document-text-outline" size={22} color="#4A6B3E" />
          <Text style={styles.menuText}>Soil Log</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6F9D5',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  logo: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4A6B3E',
  },
  notificationIcon: {
    padding: 5,
  },
  chart: {
    height: 280,
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  liveTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3B4E2E',
  },
  waitingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
  },
  readingsContainer: {
    width: '90%',
    alignSelf: 'center',
    marginBottom: 20,
  },
  individualBox: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  dataText: {
    fontSize: 15,
    color: '#333',
  },
  menuContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#ffffff',
  },
  menuButton: {
    alignItems: 'center',
  },
  menuText: {
    fontSize: 13,
    marginTop: 4,
    color: '#4A6B3E',
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingHorizontal: 20,
  },
  summaryButton: {
    backgroundColor: '#4A6B3E',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  summaryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
});
