import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Button, Card, colors, Message, Title } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { showDate } from '../../lib/inspections';
import type { Many, SiteInspection } from '../../lib/inspections';
import { confirmDelete } from '../../lib/confirm';
import { useLoadOnFocus } from '../../lib/use-load-on-focus';

export default function Inspections() {
  const { call } = useAuth();
  const insets = useSafeAreaInsets();
  const [inspections, setInspections] = useState<SiteInspection[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setInspections((await call<Many>('/site-inspections')).data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the inspections.');
    }
  }, [call]);

  useLoadOnFocus(load);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function remove(inspection: SiteInspection) {
    try {
      await call(`/site-inspections/${inspection.id}`, { method: 'DELETE' });
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete the inspection.');
    }
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      data={inspections ?? []}
      keyExtractor={(inspection) => String(inspection.id)}
      refreshing={refreshing}
      onRefresh={refresh}
      ListHeaderComponent={
        <View style={styles.header}>
          <Button title="New site inspection" onPress={() => router.push('/inspections/form')} />
          {error ? <Message kind="error">{error}</Message> : null}
        </View>
      }
      ListEmptyComponent={inspections ? <Body>No site inspections yet.</Body> : error ? undefined : <ActivityIndicator />}
      renderItem={({ item }) => (
        <Card>
          <View style={styles.top}>
            <Title>{item.site_name}</Title>
            <Text style={[styles.status, { color: item.safe_to_work ? colors.success : colors.danger }]}>
              {item.safe_to_work ? 'Safe to work' : 'Not safe to work'}
            </Text>
          </View>
          <Body>
            {showDate(item.inspection_date)}
            {item.inspection_time ? ` at ${item.inspection_time}` : ''}, {item.inspection_type.toLowerCase()}
          </Body>
          {item.inspector_name ? <Body>Inspector: {item.inspector_name}</Body> : null}
          {item.weather ? <Body>Weather: {item.weather.toLowerCase()}</Body> : null}
          {item.condition_rating ? <Body>Site condition: {item.condition_rating} out of 5</Body> : null}
          <Body>Problems: {item.problems.length ? item.problems.join(', ') : 'none'}</Body>
          {item.images.length ? <Body>Images: {item.images.length}</Body> : null}
          <Image
            accessibilityLabel={`Signature for ${item.site_name}`}
            source={{ uri: item.signature_url }}
            resizeMode="contain"
            style={styles.signature}
          />
          <Button title="View PDF" onPress={() => router.push({ pathname: '/inspections/pdf', params: { url: item.pdf_url } })} />
          <View style={styles.row}>
            <View style={styles.action}>
              <Button title="Edit" secondary onPress={() => router.push({ pathname: '/inspections/form', params: { id: item.id } })} />
            </View>
            <View style={styles.action}>
              <Button title="Delete" secondary onPress={() => confirmDelete(`Delete the inspection for ${item.site_name}?`, () => remove(item))} />
            </View>
          </View>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { gap: 12 },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  status: { fontSize: 15, fontWeight: '600' },
  signature: { width: 160, height: 64, borderWidth: 1, borderColor: colors.border, borderRadius: 4 },
  row: { flexDirection: 'row', gap: 12 },
  action: { flex: 1 },
});
