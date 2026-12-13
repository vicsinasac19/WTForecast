import {
  Image, ScrollView, StyleSheet, Text, View
} from 'react-native';

// Format the calendar date supplied by our backend.
function formatDate(value) {
  return new Date(`${value}T12:00:00Z`).toLocaleDateString(
    'en-CA',
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }
  );
}

// Receive daily summaries through the days prop.
export default function ForecastList({ days = [] }) {
  // Wait until daily summaries are available.
  if (!days.length || !days[0].date) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>5-day forecast</Text>

      <ScrollView
        horizontal
        style={{ flexGrow: 0 }}
        showsHorizontalScrollIndicator={false}
      >
        {days.map((day) => (
          <View key={day.date} style={styles.card}>
            <Text style={styles.date}>
              {formatDate(day.date)}
            </Text>

            <Image
              source={{
                uri: `https://openweathermap.org/payload/api/media/file/${day.icon}@2x.png`
              }}
              style={{ width: 64, height: 64 }}
              accessible={false}
            />

            <Text style={styles.body}>
              Low: {Math.round(day.lowC)}°C
            </Text>
            <Text style={styles.body}>
              High: {Math.round(day.highC)}°C
            </Text>
            <Text style={styles.body}>{day.description}</Text>

            <Text style={styles.note}>
              Conditions at {day.sampleTimeLocal} local time
            </Text>

            {day.isPartial && (
              <Text style={styles.note}>Partial day</Text>
            )}
          </View>
        ))}
      </ScrollView>

      <Text style={styles.note}>
        OpenWeather data. Ranges use available 3-hour forecasts.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { width: '90%', marginTop: 24 },
  heading: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  card: {
    width: 180,
    padding: 16,
    marginRight: 12,
    borderRadius: 12,
    backgroundColor: '#f1f5f9'
  },
  date: { fontSize: 16, fontWeight: 'bold' },
  body: { fontSize: 16, lineHeight: 24 },
  note: { fontSize: 14, color: '#475569', marginTop: 8 }
});
