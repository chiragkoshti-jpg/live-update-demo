import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from '../lib/auth';

function Navigator() {
  const { ready, signedIn } = useAuth();
  if (!ready) return null;

  return (
    <Stack>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="index" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="profile" options={{ title: 'Edit profile' }} />
        <Stack.Screen name="inspections/index" options={{ title: 'Site inspections' }} />
        <Stack.Screen name="inspections/form" options={{ title: 'Site inspection' }} />
        <Stack.Screen name="inspections/pdf" options={{ title: 'PDF' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ title: 'Log in' }} />
        <Stack.Screen name="signup" options={{ title: 'Sign up' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Navigator />
    </AuthProvider>
  );
}
