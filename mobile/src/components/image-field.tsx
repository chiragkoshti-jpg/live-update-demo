import { File } from 'expo-file-system';
import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { MAX_IMAGES } from '../lib/inspections';
import type { InspectionImage } from '../lib/inspections';
import { Icon } from './icons';
import { Button, colors, Message } from './ui';

type Props = {
  label: string;
  value: InspectionImage[];
  onChange: Dispatch<SetStateAction<InspectionImage[]>>;
  error?: string;
};

// Images are uploaded as soon as they are chosen. Adding and removing them only changes
// the inspection when the form is saved.
export function ImageField({ label, value, onChange, error }: Props) {
  const { upload } = useAuth();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState<string[]>([]);
  const [problem, setProblem] = useState('');
  const busy = uploading.length > 0;

  function close() {
    if (busy) return;
    setProblem('');
    setOpen(false);
  }

  async function add() {
    setProblem('');
    const room = MAX_IMAGES - value.length;
    if (room <= 0) {
      setProblem(`You can add up to ${MAX_IMAGES} images.`);
      return;
    }

    const picked = await File.pickFileAsync({ mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], multipleFiles: true });
    if (picked.canceled) return;

    const problems: string[] = [];
    if (picked.result.length > room) {
      problems.push(`You can add up to ${MAX_IMAGES} images, so only the first ${room} of your selection were used.`);
    }

    const files = picked.result.slice(0, room);
    setUploading(files.map((file) => file.uri));
    try {
      for (const file of files) {
        try {
          const { data } = await upload<{ data: InspectionImage }>('/inspection-images', file, 'image');
          onChange((images) => [...images, data]);
        } catch (cause) {
          const message = cause instanceof Error ? cause.message : 'The upload failed.';
          problems.push(cause instanceof ApiError && cause.fields.image ? cause.fields.image : message);
          // The backend cannot be reached, so the other images would fail too.
          if (cause instanceof ApiError && cause.status === 0) break;
        }
        setUploading((uris) => uris.filter((uri) => uri !== file.uri));
      }
    } finally {
      setUploading([]);
      setProblem([...new Set(problems)].join('\n'));
    }
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {value.length > 0 ? (
        <View style={styles.grid}>
          {value.map((image, index) => (
            <Image key={image.id} accessibilityLabel={`Image ${index + 1}`} source={{ uri: image.url }} resizeMethod="resize" style={styles.preview} />
          ))}
        </View>
      ) : null}
      <Button title={value.length > 0 ? 'Add or remove images' : 'Add images'} secondary onPress={() => setOpen(true)} />
      {error ? <Message kind="error">{error}</Message> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text accessibilityRole="header" style={styles.title}>
              {label} ({value.length} of {MAX_IMAGES})
            </Text>
            <Button title="Upload images" secondary busy={busy} onPress={add} />
            {problem ? <Message kind="error">{problem}</Message> : null}
            <ScrollView style={styles.list} contentContainerStyle={styles.grid}>
              {value.map((image, index) => (
                <View key={image.id} style={styles.thumbnail}>
                  <Image accessibilityLabel={`Image ${index + 1}`} source={{ uri: image.url }} resizeMethod="resize" style={styles.picture} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove image ${index + 1}`}
                    hitSlop={8}
                    onPress={() => onChange((images) => images.filter(({ id }) => id !== image.id))}
                    style={styles.remove}>
                    <Icon name="close" color="#FFFFFF" size={16} />
                  </Pressable>
                </View>
              ))}
              {uploading.map((uri) => (
                <View key={uri} style={[styles.thumbnail, styles.waiting]}>
                  <ActivityIndicator color={colors.primary} />
                </View>
              ))}
              {value.length === 0 && !busy ? <Text style={styles.hint}>No images yet. Upload JPG, PNG or WebP images.</Text> : null}
            </ScrollView>
            <Button title="Done" busy={busy} onPress={close} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  preview: { width: 64, height: 64, borderRadius: 8, backgroundColor: colors.background },
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '85%', alignSelf: 'center', gap: 12, borderRadius: 12, padding: 16, backgroundColor: colors.card },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  list: { flexShrink: 1 },
  thumbnail: { width: 88, height: 88 },
  picture: { width: 88, height: 88, borderRadius: 8, backgroundColor: colors.background },
  waiting: { alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: colors.background },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.danger,
  },
  hint: { fontSize: 15, color: colors.muted },
});
