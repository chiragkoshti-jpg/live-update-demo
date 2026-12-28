import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Button, colors, Message } from './ui';

const canUpdate = Updates.isEnabled && Platform.OS !== 'web';

// The app downloads a new version by itself when it starts. It is used after a restart.
export function useUpdateReady(): boolean {
  return Updates.useUpdates().isUpdatePending;
}

export function UpdatePanel() {
  const { currentlyRunning, isUpdatePending } = Updates.useUpdates();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  async function updateNow() {
    setBusy(true);
    setNote('');
    setError('');
    try {
      if (!isUpdatePending) {
        const check = await Updates.checkForUpdateAsync();
        if (!check.isAvailable && !check.isRollBackToEmbedded) {
          setNote('You have the latest version.');
          return;
        }
        await Updates.fetchUpdateAsync();
      }
      await Updates.reloadAsync();
    } catch (cause) {
      console.warn('Update check failed', cause);
      setError('Could not get the update. Check your internet connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  const updatedAt = currentlyRunning.isEmbeddedLaunch ? undefined : currentlyRunning.createdAt;

  return (
    <View style={[styles.panel, isUpdatePending && styles.ready]}>
      <Text style={styles.title}>{isUpdatePending ? 'Update available' : 'App version'}</Text>
      <Text style={styles.text}>
        {Constants.expoConfig?.version ?? 'Unknown'}
        {updatedAt ? `, updated ${updatedAt.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}` : ''}
      </Text>
      {canUpdate ? (
        <Button title={isUpdatePending ? 'Restart to update' : 'Check for updates'} secondary={!isUpdatePending} busy={busy} onPress={updateNow} />
      ) : null}
      {note ? <Message kind="success">{note}</Message> : null}
      {error ? <Message kind="error">{error}</Message> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 8, padding: 12, borderRadius: 12, backgroundColor: colors.background },
  ready: { backgroundColor: '#DBEAFE' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  text: { fontSize: 14, color: colors.muted },
});
