import { useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type Svg from 'react-native-svg';

import { Icon } from './icons';
import { signatureBox, SignatureDrawing, SignaturePad } from './signature-pad';
import { Button, colors, Message } from './ui';

export type SignatureFieldHandle = { toPng: () => Promise<string> };

type Props = {
  strokes: string[];
  onChange: (strokes: string[]) => void;
  error?: string;
  ref: Ref<SignatureFieldHandle>;
};

// Shows the signature as a picture. The edit icon opens a modal with the pad to draw on.
// The modal covers the whole screen and has no scroll view, so nothing scrolls while drawing.
export function SignatureField({ strokes, onChange, error, ref }: Props) {
  const svg = useRef<Svg>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);

  useImperativeHandle(ref, () => ({
    toPng: () =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Could not read the signature. Please try again.')), 5000);
        svg.current?.toDataURL((base64) => {
          clearTimeout(timer);
          resolve(base64.replace(/\s/g, ''));
        });
      }),
  }));

  function edit() {
    setDraft(strokes);
    setOpen(true);
  }

  function done() {
    onChange(draft);
    setOpen(false);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Signature</Text>
      <View style={[signatureBox.box, error ? { outlineColor: colors.danger } : null]}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={strokes.length > 0 ? 'Your signature' : 'Not signed yet'}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}>
          <SignatureDrawing ref={svg} strokes={strokes} />
          {strokes.length === 0 ? <Text style={signatureBox.hint}>Tap the edit icon to sign</Text> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit signature" hitSlop={8} onPress={edit} style={styles.edit}>
          <Icon name="edit" color="#FFFFFF" size={18} />
        </Pressable>
      </View>
      {error ? <Message kind="error">{error}</Message> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text accessibilityRole="header" style={styles.title}>
              Signature
            </Text>
            <SignaturePad strokes={draft} onChange={setDraft} />
            <View style={styles.row}>
              <View style={styles.action}>
                <Button title="Undo" secondary onPress={() => setDraft(draft.slice(0, -1))} />
              </View>
              <View style={styles.action}>
                <Button title="Clear" secondary onPress={() => setDraft([])} />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.action}>
                <Button title="Cancel" secondary onPress={() => setOpen(false)} />
              </View>
              <View style={styles.action}>
                <Button title="Done" onPress={done} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  edit: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.primary,
  },
  backdrop: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 12, borderRadius: 12, padding: 16, backgroundColor: colors.card },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', gap: 12 },
  action: { flex: 1 },
});
