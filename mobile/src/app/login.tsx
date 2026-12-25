import { router } from 'expo-router';
import { useState } from 'react';

import { ServerField } from '../components/server-field';
import { Button, Card, Field, Message, Screen } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useSubmit } from '../lib/use-submit';

export default function Login() {
  const auth = useAuth();
  const { busy, error, fields, submit } = useSubmit();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Screen>
      <Card>
        <ServerField />
        <Field label="Email" value={email} onChangeText={setEmail} error={fields.email} autoCapitalize="none" autoComplete="email" inputMode="email" />
        <Field label="Password" value={password} onChangeText={setPassword} error={fields.password} secureTextEntry autoComplete="current-password" />
        {error ? <Message kind="error">{error}</Message> : null}
        <Button title="Log in" busy={busy} onPress={() => submit(() => auth.login(email.trim(), password))} />
        <Button title="Create an account" secondary onPress={() => router.push('/signup')} />
      </Card>
    </Screen>
  );
}
