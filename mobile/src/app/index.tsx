import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { UpdateCard } from '../components/update-card';
import { Body, Button, Card, Message, Screen, Title } from '../components/ui';
import type { Dashboard as DashboardData } from '../lib/api';
import { useAuth } from '../lib/auth';
import { RELEASE_COLOR, RELEASE_LABEL } from '../release';

export default function Dashboard() {
  const { call, logout, profileVersion } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await call<DashboardData>('/dashboard'));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the dashboard.');
    }
  }, [call]);

  useEffect(() => {
    load();
  }, [load, profileVersion]);

  async function leave() {
    setLeaving(true);
    await logout();
  }

  return (
    <Screen>
      <View style={[styles.banner, { backgroundColor: RELEASE_COLOR }]}>
        <Text style={styles.bannerText}>{RELEASE_LABEL}</Text>
      </View>
      <Card>
        {data ? (
          <>
            <Title>Hello, {data.user.name}</Title>
            <Body>Email: {data.user.email}</Body>
            <Body>Member since: {data.member_since}</Body>
            <Body>Signed-in devices: {data.active_devices}</Body>
          </>
        ) : error ? null : (
          <ActivityIndicator />
        )}
        {error ? (
          <>
            <Message kind="error">{error}</Message>
            <Button title="Try again" secondary onPress={load} />
          </>
        ) : null}
        <Button title="Site inspections" onPress={() => router.push('/inspections')} />
        <Button title="Edit profile" secondary onPress={() => router.push('/profile')} />
        <Button title="Log out" secondary busy={leaving} onPress={leave} />
      </Card>
      <UpdateCard />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: 12, padding: 20, alignItems: 'center' },
  bannerText: { fontSize: 24, fontWeight: '700', color: '#FFFFFF' },
});
