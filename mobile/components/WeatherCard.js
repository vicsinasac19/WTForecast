import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { formatDate, iconUrl, localDate } from '../lib/format';

export default function WeatherCard({ weather }) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>CURRENT CONDITIONS</Text>
      <Text accessibilityRole="header" style={styles.city}>{weather.city}, {weather.country}</Text>
      <Text style={styles.date}>{formatDate(localDate(weather.timezoneOffsetSeconds),
        { weekday: 'long', month: 'long' })} · local date</Text>
      <View style={styles.temperatureRow}>
        <Text style={styles.temperature}>{Math.round(weather.temperatureC)}°<Text style={styles.unit}>C</Text></Text>
        {iconUrl(weather.icon) && <Image source={{ uri: iconUrl(weather.icon) }}
          style={styles.icon} accessible={false} />}
      </View>
      <Text style={styles.description}>{weather.description}</Text>
      <View style={styles.metrics}>
        <View style={styles.metric}><Text style={styles.label}>Feels like</Text>
          <Text style={styles.value}>{Math.round(weather.feelsLikeC)}°C</Text></View>
        <View style={styles.metric}><Text style={styles.label}>Humidity</Text>
          <Text style={styles.value}>{weather.humidityPercent}%</Text></View>
        <View style={styles.metric}><Text style={styles.label}>Wind</Text>
          <Text style={styles.value}>{weather.windSpeedKmh}<Text style={styles.windUnit}> km/h</Text></Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.pale, borderRadius: 20, padding: 24 },
  eyebrow: { color: '#507478', fontSize: 10, fontWeight: '700', letterSpacing: 2, marginBottom: 10 },
  city: { color: colors.ink, fontSize: 27, fontWeight: '700' },
  date: { color: colors.muted, fontSize: 12, marginTop: 8 },
  temperatureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 },
  temperature: { fontSize: 76, fontWeight: '500', color: colors.ink, letterSpacing: -4 },
  unit: { fontSize: 34, letterSpacing: -1 },
  icon: { width: 96, height: 96 },
  description: { color: colors.ink, fontSize: 17, textTransform: 'capitalize', marginBottom: 24 },
  metrics: { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderColor: '#bfd7d6', paddingTop: 20 },
  metric: { flex: 1 },
  label: { color: '#507478', fontSize: 12, marginBottom: 8 },
  value: { color: colors.ink, fontSize: 21, fontWeight: '600' },
  windUnit: { fontSize: 12, fontWeight: '400' }
});
