import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider, useAuth } from '../lib/auth';

function Navigator() {
  const { ready, signedIn } = useAuth();
  if (!ready) return null;

  return (
    // On iOS 26 the header is see-through by default and the screen starts underneath it.
    <Stack screenOptions={{ headerTransparent: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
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
    <GestureHandlerRootView>
      <AuthProvider>
        <StatusBar style="dark" />
        <Navigator />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
