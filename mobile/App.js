import { useState } from 'react';
import {
  Alert, Button, Keyboard, ScrollView, StyleSheet, Text, TextInput, View
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import ForecastList from './components/ForecastList';


export default function App() {
  // Remember the city as the user types.
  const [city, setCity] = useState('');

  // Remember whether a weather request is running.
  const [loading, setLoading] = useState(false);

  // Store the weather returned by our backend.
  const [weather, setWeather] = useState(null);

  // Request weather for the city entered.
  async function handleSearch() {
    const trimmedCity = city.trim();

    if (!trimmedCity) {
      Alert.alert('Enter a city', 'Please type a city name.');
      return;
    }

    setLoading(true);

    try {
      // Contact our Express backend.
      const response = await fetch(
        'http://192.168.2.11:3000/api/weather?city=' +
          encodeURIComponent(trimmedCity)
      );

      // Read the weather data.
      const data = await response.json();

      // Show the backend's message if the request failed.
      if (!response.ok) {
        Alert.alert(
          'Weather unavailable',
          data.message || 'Please try again.'
        );
        return;
      }

      // Store the result so React can display it.
      setWeather(data);

      // Close the keyboard to make the result visible.
      Keyboard.dismiss();
    } catch {
      Alert.alert(
        'Connection problem',
        'Could not reach the weather server.'
      );
    } finally {
      // Finish the searching state after success or failure.
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text>WTForecast</Text>
      <TextInput
        placeholder="Enter city"
        value={city}
        onChangeText={setCity}
      />
      <Button
        title={loading ? 'Searching...' : 'Search'}
        onPress={handleSearch}
        disabled={loading}
      />
      {weather && (
        <View
          style={{
            width: '90%',
            marginTop: 20,
            padding: 20,
            borderRadius: 12,
            backgroundColor: '#eef6ff'
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
            {weather.city}, {weather.country}
          </Text>

          <Text style={{ fontSize: 36, fontWeight: 'bold' }}>
            {Math.round(weather.temperatureC)}°C
          </Text>

          <Text>{weather.description}</Text>

          <Text>
            Feels like: {Math.round(weather.feelsLikeC)}°C
          </Text>

          <Text>Humidity: {weather.humidityPercent}%</Text>
          <Text>Wind: {weather.windSpeedKmh} km/h</Text>
        </View>
      )}
      {weather && <ForecastList days={weather.forecast} />}
      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40
  },
});
