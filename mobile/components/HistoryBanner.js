import { useEffect, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { requestJson } from '../lib/api';
import { formatDate } from '../lib/format';
import { colors } from '../theme';

export default function HistoryBanner({ date }) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [fade] = useState(() => new Animated.Value(1));
  const event = history?.events?.[index];

  useEffect(() => {
    const controller = new AbortController();
    requestJson('/history?date=' + date, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setHistory(data);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(true);
        setLoading(false);
      });
    return () => controller.abort();
  }, [date, attempt]);

  // Respect the phone's motion setting, including changes while the app is open.
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduceMotion(value); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { active = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (!event || reduceMotion) { fade.setValue(1); return; }
    fade.setValue(0);
    const animation = Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [event, reduceMotion, fade]);

  const openLink = (url) => Linking.openURL(url).catch(() =>
    Alert.alert('Link unavailable', 'Please try opening this link again later.'));

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>A MOMENT TO LOOK BACK</Text>
      <Text accessibilityRole="header" style={styles.heading}>This day in history<Text style={styles.dot}>.</Text></Text>
      <Text style={styles.date}>{formatDate(date, { month: 'long' })}</Text>
      {loading && <Text style={styles.body}>Finding a moment in time…</Text>}
      {error && <View><Text style={styles.body}>History is unavailable right now. Your weather is still available.</Text>
        <Pressable accessibilityRole="button" style={styles.action}
          onPress={() => { setLoading(true); setError(false); setAttempt((value) => value + 1); }}>
          <Text style={styles.actionText}>Try again</Text>
        </Pressable></View>}
      {event && !loading && !error && <>
        <Animated.View style={{ opacity: fade,
          transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
          <Text style={styles.year}>{event.year}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.body}>{event.text}</Text>
        </Animated.View>
        <View style={styles.actions}>
          <Text style={styles.counter}>{index + 1} / {history.events.length}</Text>
          <Pressable accessibilityRole="button" style={styles.action} disabled={history.events.length < 2}
            onPress={() => setIndex((value) => (value + 1) % history.events.length)}>
            <Text style={styles.actionText}>Next event →</Text>
          </Pressable>
        </View>
        <View style={styles.sources}>
          <Pressable accessibilityRole="link" style={styles.sourceLink} onPress={() => openLink(history.source.url)}>
            <Text style={styles.source}>{history.source.title}</Text>
          </Pressable>
          <Pressable accessibilityRole="link" style={styles.sourceLink} onPress={() => openLink(history.source.licenseUrl)}>
            <Text style={styles.source}>{history.source.license}</Text>
          </Pressable>
        </View>
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.teal, borderRadius: 20, padding: 24, marginTop: 28 },
  eyebrow: { color: '#b1d1ca', fontSize: 10, fontWeight: '700', letterSpacing: 1.6, marginBottom: 12 },
  heading: { color: '#f6f5e9', fontSize: 28, lineHeight: 34, fontWeight: '700' },
  dot: { color: colors.gold },
  date: { color: '#b4ceca', fontSize: 13, borderBottomWidth: 1, borderColor: '#527077',
    paddingBottom: 16, marginTop: 12, marginBottom: 18 },
  year: { color: colors.gold, fontSize: 30, marginBottom: 12, fontWeight: '500' },
  body: { color: '#e0e9e3', fontSize: 15, lineHeight: 25 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  counter: { color: '#a8c1bd', fontSize: 12 },
  action: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  actionText: { color: '#f6f5e9', fontSize: 14, fontWeight: '600' },
  sources: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, borderTopWidth: 1,
    borderColor: '#3b5d65', marginTop: 10 },
  sourceLink: { minHeight: 44, justifyContent: 'center' },
  source: { color: '#b4ceca', fontSize: 10, textDecorationLine: 'underline' }
});
