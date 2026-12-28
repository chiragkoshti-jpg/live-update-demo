import { toIsoDate } from '../lib/inspections';
import type { DateFieldProps } from './date-field';
import { colors, Message } from './ui';

function WebField({ label, value, onChange, error, type, max }: DateFieldProps & { type: 'date' | 'time'; max?: string }) {
  return (
    <label style={{ display: 'grid', gap: 6, fontFamily: 'system-ui', fontSize: 15, fontWeight: 600, color: colors.text }}>
      {label}
      <input
        type={type}
        value={value}
        max={max}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        style={{ minHeight: 46, border: `1px solid ${colors.border}`, borderRadius: 8, padding: '0 12px', font: '16px system-ui' }}
      />
      {error ? <Message kind="error">{error}</Message> : null}
    </label>
  );
}

export function DateField(props: DateFieldProps) {
  return <WebField {...props} type="date" max={toIsoDate(new Date())} />;
}

export function TimeField(props: DateFieldProps) {
  return <WebField {...props} type="time" />;
}
