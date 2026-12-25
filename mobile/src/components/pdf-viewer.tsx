import { File, Paths } from 'expo-file-system';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import PdfRendererView from 'react-native-pdf-renderer';

import { Message } from './ui';

// The native viewer reads a file on the phone, so download the PDF first.
export function PdfViewer({ url }: { url: string }) {
  const [file, setFile] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let open = true;
    File.downloadFileAsync(url, new File(Paths.cache, 'site-inspection.pdf'), { idempotent: true })
      .then((downloaded) => open && setFile(downloaded.uri))
      .catch(() => open && setError('Could not load the PDF. Go back, pull down to refresh the list, and try again.'));
    return () => {
      open = false;
    };
  }, [url]);

  if (error) {
    return (
      <View style={styles.center}>
        <Message kind="error">{error}</Message>
      </View>
    );
  }
  if (!file) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return <PdfRendererView style={styles.viewer} source={file} onError={() => setError('This PDF could not be opened.')} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
  viewer: { flex: 1, backgroundColor: '#E5E7EB' },
});
