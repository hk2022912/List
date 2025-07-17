// pages/TakeAction.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TakeAction({ navigation, route }) {
  const { label, value, numericValue, status, color } = route.params;

  let message = '';
  if (numericValue < 40) {
    message = 'Yellowing leaves and stunted plants';
  } else if (numericValue < 60) {
    message = 'Needs monitoring and possible intervention';
  } else {
    message = `${label} level is sufficient`;
  }

  return (
    <ImageBackground
      source={require('../../images/actionbg.png')}
      style={styles.bg}
      resizeMode="cover"
    >
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={26} color="white" />
      </TouchableOpacity>

      <View style={styles.centerContent}>
        <Text style={styles.title}>{label} STATUS:</Text>
        <Text style={[styles.percent, { color }]}>{value}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => navigation.navigate('ActionSteps')}
      >
        <Text style={styles.actionText}>TAKE ACTION</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: '#4A6B3E',
    padding: 8,
    borderRadius: 18,
    zIndex: 10,
  },


  centerContent: {
    alignItems: 'center',
    marginTop: 120,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  percent: {
    fontSize: 52,
    fontWeight: 'bold',
  },
  message: {
    fontSize: 16,
    color: '#B71C1C',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  actionBtn: {
    position: 'absolute',
    bottom: 100,
    right: 1,
    backgroundColor: '#2E7D32',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 22,
    borderRadius: 10,
    elevation: 3,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 10,
    fontSize: 16,
  },
});
