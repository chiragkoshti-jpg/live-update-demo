import { useState } from 'react';

import { ServerField } from '../components/server-field';
import { Button, Card, Field, Message, Screen } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useSubmit } from '../lib/use-submit';

export default function SignUp() {
  const auth = useAuth();
  const { busy, error, fields, submit } = useSubmit();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const create = () =>
    auth.register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      password_confirmation: confirmation,
    });

  return (
    <Screen>
      <Card>
        <ServerField />
        <Field label="Name" value={name} onChangeText={setName} error={fields.name} autoComplete="name" />
        <Field label="Email" value={email} onChangeText={setEmail} error={fields.email} autoCapitalize="none" autoComplete="email" inputMode="email" />
        <Field label="Password (at least 8 characters)" value={password} onChangeText={setPassword} error={fields.password} secureTextEntry autoComplete="new-password" />
        <Field label="Confirm password" value={confirmation} onChangeText={setConfirmation} secureTextEntry autoComplete="new-password" />
        {error ? <Message kind="error">{error}</Message> : null}
        <Button title="Sign up" busy={busy} onPress={() => submit(create)} />
      </Card>
    </Screen>
  );
}
