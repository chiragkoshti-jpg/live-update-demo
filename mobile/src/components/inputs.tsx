import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, Message } from './ui';

type OptionProps = { label: string; options: string[]; error?: string };

function Option({ title, role, selected, onPress }: { title: string; role: 'radio' | 'checkbox'; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={title}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={styles.option}>
      <View style={[styles.mark, role === 'radio' && styles.markRound, selected && styles.markSelected]}>
        {selected ? <Text style={styles.tick}>{role === 'radio' ? '●' : '✓'}</Text> : null}
      </View>
      <Text style={styles.optionText}>{title}</Text>
    </Pressable>
  );
}

// Pick exactly one.
export function RadioField({ label, options, error, value, onChange }: OptionProps & { value: string; onChange: (value: string) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      {options.map((option) => (
        <Option key={option} title={option} role="radio" selected={option === value} onPress={() => onChange(option)} />
      ))}
      {error ? <Message kind="error">{error}</Message> : null}
    </View>
  );
}

// Pick any number, including none.
export function CheckboxField({ label, options, error, value, onChange }: OptionProps & { value: string[]; onChange: (value: string[]) => void }) {
  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);

  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.columns}>
        {options.map((option) => (
          <View key={option} style={styles.column}>
            <Option title={option} role="checkbox" selected={value.includes(option)} onPress={() => toggle(option)} />
          </View>
        ))}
      </View>
      {error ? <Message kind="error">{error}</Message> : null}
    </View>
  );
}

export function SwitchField({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.switchValue}>
        <Text style={styles.optionText}>{value ? 'Yes' : 'No'}</Text>
        <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.success, false: '#9CA3AF' }} thumbColor="#FFFFFF" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 4 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  optionText: { flexShrink: 1, paddingRight: 8, fontSize: 16, color: colors.text },
  mark: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#6B7280',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markRound: { borderRadius: 12 },
  markSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  tick: { color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '700' },
  columns: { flexDirection: 'row', flexWrap: 'wrap' },
  column: { width: '50%' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  switchValue: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
