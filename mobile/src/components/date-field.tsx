import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { fromIsoDate, showDate, toIsoDate } from '../lib/inspections';
import { colors, Message } from './ui';

export type DateFieldProps = { label: string; value: string; onChange: (value: string) => void; error?: string };

// Android opens a calendar dialog. iPhone shows its own date control in the form.
export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const picker = {
    value: fromIsoDate(value),
    mode: 'date' as const,
    maximumDate: new Date(),
    onValueChange: (_event: unknown, date: Date) => onChange(toIsoDate(date)),
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker {...picker} style={styles.ios} />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${showDate(value)}`}
          onPress={() => DateTimePickerAndroid.open(picker)}
          style={styles.input}>
          <Text style={styles.value}>{showDate(value)}</Text>
        </Pressable>
      )}
      {error ? <Message kind="error">{error}</Message> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  ios: { alignSelf: 'flex-start' },
  input: {
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  value: { fontSize: 16, color: colors.text },
});
