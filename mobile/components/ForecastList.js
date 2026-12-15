import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { formatDate, iconUrl } from '../lib/format';

// Each card receives one daily summary from the shared backend.
export default function ForecastList({ days = [] }) {
  return (
    <View style={styles.section}>
      <Text style={styles.eyebrow}>PLAN A LITTLE FURTHER</Text>
      <Text accessibilityRole="header" style={styles.heading}>Five-day outlook</Text>
      {days.length ? <ScrollView horizontal style={styles.list}
        contentContainerStyle={styles.cards} showsHorizontalScrollIndicator={false}
        accessibilityLabel="Daily forecasts. Swipe horizontally for more days.">
        {days.map((day) => (
          <View key={day.date} style={styles.card}>
            <Text style={styles.date}>{formatDate(day.date, { weekday: 'short' })}</Text>
            {iconUrl(day.icon) && <Image source={{ uri: iconUrl(day.icon) }}
              style={styles.icon} accessible={false} />}
            <View style={styles.range}>
              <Text style={styles.high}>{Math.round(day.highC)}°</Text>
              <Text style={styles.low}>{Math.round(day.lowC)}°</Text>
            </View>
            <Text style={styles.body}>{day.description}</Text>
            <Text style={styles.note}>At {day.sampleTimeLocal} local</Text>
            {day.isPartial && <Text style={styles.partial}>Partial day</Text>}
          </View>
        ))}
      </ScrollView> : <Text style={styles.note}>Daily forecasts are unavailable right now.</Text>}
      <Text style={styles.note}>OpenWeather · Highs and lows use available 3-hour readings.
        Conditions are sampled once per day. Partial days have fewer than eight readings.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 28 },
  eyebrow: { color: '#507478', fontSize: 10, fontWeight: '700', letterSpacing: 1.8, marginBottom: 7 },
  heading: { color: colors.ink, fontSize: 24, fontWeight: '700', marginBottom: 16 },
  list: { flexGrow: 0 },
  cards: { paddingBottom: 8 },
  card: { width: 166, padding: 18, marginRight: 12, borderRadius: 15,
    backgroundColor: colors.white, borderWidth: 1, borderColor: '#e0e5de' },
  date: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  icon: { width: 72, height: 72 },
  range: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  high: { color: colors.ink, fontSize: 28, fontWeight: '600' },
  low: { color: colors.muted, fontSize: 20 },
  body: { color: colors.ink, fontSize: 14, lineHeight: 21, textTransform: 'capitalize' },
  note: { fontSize: 11, lineHeight: 18, color: colors.muted, marginTop: 10 },
  partial: { fontSize: 10, color: '#746946', marginTop: 10, alignSelf: 'flex-start',
    backgroundColor: '#f6f0db', paddingVertical: 4, paddingHorizontal: 7, borderRadius: 4 }
});
