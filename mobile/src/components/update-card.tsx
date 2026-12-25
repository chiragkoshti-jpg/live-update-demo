import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform } from 'react-native';

import { Body, Button, Card, Message, Title } from './ui';

const canUpdate = Updates.isEnabled && Platform.OS !== 'web';

export function UpdateCard() {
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
          setNote('You already have the latest version.');
          return;
        }
        await Updates.fetchUpdateAsync();
      }
      await Updates.reloadAsync();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The update check failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <Title>App update</Title>
      <Body>Build version: {Constants.expoConfig?.version ?? 'unknown'}</Body>
      {canUpdate ? (
        <>
          <Body>
            {currentlyRunning.isEmbeddedLaunch
              ? 'Running: the code that came with the installed build'
              : `Running: live update from ${currentlyRunning.createdAt?.toLocaleString() ?? 'unknown time'}`}
          </Body>
          {isUpdatePending ? <Message kind="success">A new version is downloaded and ready.</Message> : null}
          <Button title={isUpdatePending ? 'Restart to update' : 'Update now'} onPress={updateNow} busy={busy} />
        </>
      ) : (
        <Body>Live updates work only in an installed release build.</Body>
      )}
      {note ? <Message kind="success">{note}</Message> : null}
      {error ? <Message kind="error">{error}</Message> : null}
    </Card>
  );
}
