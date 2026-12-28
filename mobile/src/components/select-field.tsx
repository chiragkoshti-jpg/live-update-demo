import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, Message } from './ui';

type Props = { label: string; options: string[]; value: string; onChange: (value: string) => void; error?: string };

// A dropdown: tap the field, then pick one option from the list.
export function SelectField({ label, options, value, onChange, error }: Props) {
  const [open, setOpen] = useState(false);

  function choose(option: string) {
    onChange(option);
    setOpen(false);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value || 'not selected'}`}
        onPress={() => setOpen(true)}
        style={[styles.input, error ? { borderColor: colors.danger } : null]}>
        <Text style={[styles.value, !value && { color: '#6B7280' }]}>{value || 'Select an option'}</Text>
        <Text style={styles.arrow}>▼</Text>
      </Pressable>
      {error ? <Message kind="error">{error}</Message> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Close the list" onPress={() => setOpen(false)} style={styles.backdrop}>
          <View style={styles.sheet} onStartShouldSetResponder={() => true}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <ScrollView>
              {options.map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="menuitem"
                  accessibilityLabel={option}
                  accessibilityState={{ selected: option === value }}
                  onPress={() => choose(option)}
                  style={styles.option}>
                  <Text style={[styles.value, option === value && styles.chosen]}>{option}</Text>
                  {option === value ? <Text style={styles.chosen}>✓</Text> : null}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  input: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  value: { fontSize: 16, color: colors.text },
  arrow: { fontSize: 12, color: colors.muted },
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '80%', alignSelf: 'center', borderRadius: 12, padding: 16, backgroundColor: colors.card },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.text, paddingBottom: 8 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chosen: { fontSize: 16, fontWeight: '700', color: colors.primary },
});
