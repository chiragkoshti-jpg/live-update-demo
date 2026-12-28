import { useCallback, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { Button, Card, Field, Message, Screen } from '../../components/ui';
import type { Dashboard } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLoadOnFocus } from '../../lib/use-load-on-focus';
import { useSubmit } from '../../lib/use-submit';

export default function Profile() {
  const { call, updateProfile } = useAuth();
  const { busy, error, fields, submit } = useSubmit();
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    setSaved(false);
    call<Dashboard>('/dashboard')
      .then(({ user }) => {
        setName(user.name);
        setEmail(user.email);
        setLoaded(true);
      })
      .catch((cause: Error) => setLoadError(cause.message));
  }, [call]);

  useLoadOnFocus(load);

  async function save() {
    setSaved(false);
    await submit(async () => {
      const user = await updateProfile({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        current_password: current,
        password,
        password_confirmation: confirmation,
      });
      setName(user.name);
      setEmail(user.email);
      setCurrent('');
      setPassword('');
      setConfirmation('');
      setSaved(true);
    });
  }

  if (!loaded) {
    return <Screen>{loadError ? <Message kind="error">{loadError}</Message> : <ActivityIndicator />}</Screen>;
  }

  return (
    <Screen>
      <Card>
        <Field label="Name" value={name} onChangeText={setName} error={fields.name} autoComplete="name" />
        <Field label="Email" value={email} onChangeText={setEmail} error={fields.email} autoCapitalize="none" autoComplete="email" inputMode="email" />
        <Field label="Current password (only to change it)" value={current} onChangeText={setCurrent} error={fields.current_password} secureTextEntry autoComplete="current-password" />
        <Field label="New password" value={password} onChangeText={setPassword} error={fields.password} secureTextEntry autoComplete="new-password" />
        <Field label="Confirm new password" value={confirmation} onChangeText={setConfirmation} secureTextEntry autoComplete="new-password" />
        {error ? <Message kind="error">{error}</Message> : null}
        {saved ? <Message kind="success">Profile saved.</Message> : null}
        <Button title="Save" busy={busy} onPress={save} />
      </Card>
    </Screen>
  );
}
