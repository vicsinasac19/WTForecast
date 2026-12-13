import { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';


export default function App() {
  // Remember the city as the user types.
  const [city, setCity] = useState('');

  // Check the city before starting a search.
  function handleSearch() {
    // Remove spaces from the beginning and end.
    const trimmedCity = city.trim();

    // Show a message and stop if the input is empty.
    if (!trimmedCity) {
      Alert.alert('Enter a city', 'Please type a city name.');
      return;
    }

    // Confirm which city will be searched.
    Alert.alert('City selected', trimmedCity);
  }

  return (
    <View style={styles.container}>
      <Text>WTForecast</Text>
      <TextInput
        placeholder="Enter city"
        value={city}
        onChangeText={setCity}
      />
      <Button title="Search" onPress={handleSearch} />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
