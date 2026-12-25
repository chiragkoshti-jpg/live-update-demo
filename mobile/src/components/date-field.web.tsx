import { toIsoDate } from '../lib/inspections';
import type { DateFieldProps } from './date-field';
import { colors, Message } from './ui';

export function DateField({ label, value, onChange, error }: DateFieldProps) {
  return (
    <label style={{ display: 'grid', gap: 6, fontFamily: 'system-ui', fontSize: 15, fontWeight: 600, color: colors.text }}>
      {label}
      <input
        type="date"
        value={value}
        max={toIsoDate(new Date())}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        style={{ minHeight: 46, border: `1px solid ${colors.border}`, borderRadius: 8, padding: '0 12px', font: '16px system-ui' }}
      />
      {error ? <Message kind="error">{error}</Message> : null}
    </label>
  );
}
