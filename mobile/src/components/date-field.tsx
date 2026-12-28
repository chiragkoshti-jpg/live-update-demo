import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { fromIsoDate, showDate, toIsoDate, toTime } from '../lib/inspections';
import { colors, Message } from './ui';

export type DateFieldProps = { label: string; value: string; onChange: (value: string) => void; error?: string };

// Android opens a dialog. iPhone shows its own control in the form.
function PickerField({
  label,
  error,
  text,
  picker,
}: {
  label: string;
  error?: string;
  text: string;
  picker: { value: Date; mode: 'date' | 'time'; maximumDate?: Date; is24Hour?: boolean; onValueChange: (event: unknown, date: Date) => void };
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker {...picker} style={styles.ios} />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${text}`}
          onPress={() => DateTimePickerAndroid.open(picker)}
          style={styles.input}>
          <Text style={styles.value}>{text}</Text>
        </Pressable>
      )}
      {error ? <Message kind="error">{error}</Message> : null}
    </View>
  );
}

export function DateField({ label, value, onChange, error }: DateFieldProps) {
  return (
    <PickerField
      label={label}
      error={error}
      text={showDate(value)}
      picker={{
        value: fromIsoDate(value),
        mode: 'date',
        maximumDate: new Date(),
        onValueChange: (_event, date) => onChange(toIsoDate(date)),
      }}
    />
  );
}

// The value is 24-hour time, such as "09:30".
export function TimeField({ label, value, onChange, error }: DateFieldProps) {
  const [hours, minutes] = value.split(':').map(Number);
  const time = new Date();
  time.setHours(hours, minutes, 0, 0);

  return (
    <PickerField
      label={label}
      error={error}
      text={value}
      picker={{ value: time, mode: 'time', is24Hour: true, onValueChange: (_event, date) => onChange(toTime(date)) }}
    />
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
