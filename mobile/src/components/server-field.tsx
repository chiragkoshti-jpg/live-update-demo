import { useAuth } from '../lib/auth';
import { Field } from './ui';

export function ServerField() {
  const { server, setServer } = useAuth();
  return (
    <Field
      label="Server address"
      value={server}
      onChangeText={setServer}
      placeholder="192.168.1.20:8000"
      autoCapitalize="none"
      autoCorrect={false}
      inputMode="url"
    />
  );
}
