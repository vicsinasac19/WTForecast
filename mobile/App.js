import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, ScrollView, StatusBar as NativeStatusBar, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import ForecastList from './components/ForecastList';
import HistoryBanner from './components/HistoryBanner';
import { requestJson } from './lib/api';
import { localDate } from './lib/format';
import { colors } from './theme';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  // Store the API response in state so both weather components update together.
  async function handleSearch() {
    if (loading) return;
    const trimmed = city.trim();
    if (!trimmed) { setError('Please enter a city name.'); return; }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError('');
    setLoading(true);
    Keyboard.dismiss();
    try {
      const data = await requestJson('/weather?city=' + encodeURIComponent(trimmed),
        { signal: controller.signal });
      if (!controller.signal.aborted) setWeather(data);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  const historyDate = localDate(weather?.timezoneOffsetSeconds);
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.brandRow}>
            <View style={styles.mark}><Text style={styles.markText}>W</Text></View>
            <Text style={styles.brand}>WTForecast</Text>
          </View>
          <Text style={styles.eyebrow}>LOOK AHEAD. STEP OUTSIDE.</Text>
          <Text accessibilityRole="header" style={styles.title}>Make it your day.</Text>
          <Text style={styles.subtitle}>Your weather, your outlook, and a little history.</Text>
          <SearchBar city={city} onChange={setCity} onSearch={handleSearch} loading={loading} />
          {error ? <View style={styles.error}>
            <Text accessibilityRole="alert" style={styles.errorText}>{error}
              {weather ? ' The previous forecast remains below.' : ''}</Text>
          </View> : null}
          {loading && <Text accessibilityLiveRegion="polite" style={styles.status}>Getting the latest conditions…</Text>}
          {weather ? <>
            <WeatherCard weather={weather} />
            <ForecastList days={weather.forecast} />
          </> : <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>What’s it like out there?</Text>
            <Text style={styles.subtitle}>Search a city to see current conditions and your five-day forecast.
              Add a country code to narrow the search, such as Montreal,CA.</Text>
          </View>}
          <HistoryBanner key={historyDate} date={historyDate} />
          <Text style={styles.footer}>Weather by OpenWeather · Built for curious days.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 48,
    paddingTop: Platform.OS === 'ios' ? 64 : (NativeStatusBar.currentHeight || 24) + 20 },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 34 },
  mark: { width: 34, height: 34, borderRadius: 10, borderBottomLeftRadius: 3,
    backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: '#f6f5e9', fontSize: 22, fontWeight: '700' },
  brand: { color: colors.ink, fontSize: 23, fontWeight: '700', letterSpacing: -0.8 },
  eyebrow: { color: '#507478', fontSize: 10, letterSpacing: 1.8, fontWeight: '700', marginBottom: 10 },
  title: { color: colors.ink, fontSize: 34, lineHeight: 41, letterSpacing: -1.2, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 23, marginTop: 8 },
  welcome: { backgroundColor: colors.pale, borderRadius: 20, padding: 24, minHeight: 150 },
  welcomeTitle: { color: colors.ink, fontSize: 23, fontWeight: '600', marginBottom: 6 },
  status: { color: colors.muted, fontSize: 12, marginBottom: 15 },
  error: { backgroundColor: '#fff1e9', borderWidth: 1, borderColor: '#e8b4a1',
    padding: 14, borderRadius: 10, marginBottom: 16 },
  errorText: { color: colors.error, fontSize: 14, lineHeight: 22 },
  footer: { color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 28, lineHeight: 18 }
});
