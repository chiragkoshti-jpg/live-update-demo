import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../../components/icons';
import { Body, Button, Card, colors, Message, Screen, Title } from '../../components/ui';
import type { Dashboard as DashboardData } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { showDate } from '../../lib/inspections';
import type { SiteInspection } from '../../lib/inspections';
import { useLoadOnFocus } from '../../lib/use-load-on-focus';

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

const openList = () => router.navigate('/inspections');

export default function Dashboard() {
  const { call, setUser } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const dashboard = await call<DashboardData>('/dashboard');
      setData(dashboard);
      setUser(dashboard.user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the dashboard.');
    }
  }, [call, setUser]);

  useLoadOnFocus(load);

  if (!data) {
    return (
      <Screen>
        {error ? (
          <Card>
            <Message kind="error">{error}</Message>
            <Button title="Try again" secondary onPress={load} />
          </Card>
        ) : (
          <ActivityIndicator />
        )}
      </Screen>
    );
  }

  const { user, summary, recent } = data;

  return (
    <Screen>
      <View style={styles.welcome}>
        <Text accessibilityRole="header" style={styles.hello}>
          {greeting()}, {user.name.split(' ')[0]}
        </Text>
        <Text style={styles.date}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
      </View>
      {error ? <Message kind="error">{error}</Message> : null}

      <View style={styles.tiles}>
        <Tile label="All inspections" value={String(summary.total)} />
        <Tile label="This week" value={String(summary.this_week)} />
        <Tile label="Not safe to work" value={String(summary.not_safe)} color={summary.not_safe > 0 ? colors.danger : undefined} />
        <Tile label="Average condition" value={summary.average_rating === null ? 'None' : `${summary.average_rating} / 5`} />
      </View>

      <Button title="New site inspection" onPress={() => router.push('/inspections/form')} />

      <Card>
        <Title>Recent inspections</Title>
        {recent.length ? recent.map((inspection) => <RecentRow key={inspection.id} inspection={inspection} />) : <Body>No site inspections yet.</Body>}
        <Button title="View all site inspections" secondary onPress={openList} />
      </Card>
    </Screen>
  );
}

function Tile({ label, value, color = colors.text }: { label: string; value: string; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={openList} style={styles.tile}>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </Pressable>
  );
}

function RecentRow({ inspection }: { inspection: SiteInspection }) {
  const safe = inspection.safe_to_work;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${inspection.site_name}, ${safe ? 'safe' : 'not safe'}`}
      onPress={() => router.push({ pathname: '/inspections/form', params: { id: inspection.id } })}
      style={styles.row}>
      <View style={styles.rowText}>
        <Text numberOfLines={1} style={styles.site}>
          {inspection.site_name}
        </Text>
        <Text style={styles.detail}>
          {showDate(inspection.inspection_date)}, {inspection.inspection_type.toLowerCase()}
        </Text>
      </View>
      <Text style={[styles.badge, safe ? styles.safe : styles.unsafe]}>{safe ? 'Safe' : 'Not safe'}</Text>
      <Icon name="chevron" color={colors.muted} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  welcome: { gap: 4, borderRadius: 12, padding: 20, backgroundColor: '#1E3A8A' },
  hello: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  date: { fontSize: 15, color: '#DBEAFE' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { flexGrow: 1, flexBasis: '45%', gap: 4, borderRadius: 12, padding: 16, backgroundColor: colors.card },
  value: { fontSize: 26, fontWeight: '700' },
  tileLabel: { fontSize: 14, color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  rowText: { flex: 1, gap: 2 },
  site: { fontSize: 16, fontWeight: '600', color: colors.text },
  detail: { fontSize: 14, color: colors.muted },
  badge: { overflow: 'hidden', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, fontSize: 13, fontWeight: '600' },
  safe: { color: colors.success, backgroundColor: '#DCFCE7' },
  unsafe: { color: colors.danger, backgroundColor: '#FEE2E2' },
});
