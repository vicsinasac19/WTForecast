import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

export default function SearchBar({ city, onChange, onSearch, loading }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>Find your forecast</Text>
      <View style={styles.row}>
        <TextInput accessibilityLabel="City name"
          placeholder="e.g. Montreal,CA" placeholderTextColor={colors.muted}
          value={city} onChangeText={onChange} onSubmitEditing={onSearch}
          returnKeyType="search" maxLength={120} autoCorrect={false}
          style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityLabel={loading ? 'Searching' : 'Search weather'}
          accessibilityState={{ disabled: loading, busy: loading }}
          onPress={onSearch} disabled={loading}
          style={({ pressed }) => [styles.button, (pressed || loading) && styles.pressed]}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Search</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 28, marginBottom: 20 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '600', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, minWidth: 0, minHeight: 52, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, backgroundColor: colors.white, paddingHorizontal: 14, fontSize: 16, color: colors.ink },
  button: { minWidth: 88, minHeight: 52, paddingHorizontal: 16, justifyContent: 'center',
    alignItems: 'center', backgroundColor: colors.teal, borderRadius: 12 },
  buttonText: { color: colors.white, fontWeight: '600', fontSize: 15 },
  pressed: { opacity: 0.65 }
});
