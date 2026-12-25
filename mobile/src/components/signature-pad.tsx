import { useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Button, colors, Message } from './ui';

// Lines are stored in this fixed size, so they fit the pad on any phone.
const WIDTH = 600;
const HEIGHT = 240;

export type SignaturePadHandle = { toPng: () => Promise<string> };

type Props = {
  strokes: string[];
  onChange: (strokes: string[]) => void;
  error?: string;
  ref: Ref<SignaturePadHandle>;
};

// Draws with the finger. Each stroke is an SVG path, so an old signature can be opened and changed.
export function SignaturePad({ strokes, onChange, error, ref }: Props) {
  const svg = useRef<Svg>(null);
  const padWidth = useRef(WIDTH);
  const drawing = useRef('');
  const [current, setCurrent] = useState('');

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

  function point({ nativeEvent }: GestureResponderEvent) {
    const scale = WIDTH / padWidth.current;
    const x = Math.min(Math.max(nativeEvent.locationX * scale, 0), WIDTH);
    const y = Math.min(Math.max(nativeEvent.locationY * scale, 0), HEIGHT);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  function begin(event: GestureResponderEvent) {
    const start = point(event);
    // The line to the same point makes a single tap show as a dot.
    drawing.current = `M${start} L${start}`;
    setCurrent(drawing.current);
    // Returning true stops Android's scroll view from taking the touch in the middle of a stroke.
    return true;
  }

  function move(event: GestureResponderEvent) {
    drawing.current += ` L${point(event)}`;
    setCurrent(drawing.current);
  }

  function end() {
    if (drawing.current) onChange([...strokes, drawing.current]);
    drawing.current = '';
    setCurrent('');
  }

  function release(event: GestureResponderEvent) {
    move(event);
    end();
  }

  const lines = current ? [...strokes, current] : strokes;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Signature</Text>
      <View
        accessible
        accessibilityLabel="Signature pad. Draw with your finger."
        testID="signature-pad"
        onLayout={({ nativeEvent }) => {
          padWidth.current = nativeEvent.layout.width;
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Keep the touch, so drawing up or down does not scroll the form.
        onResponderTerminationRequest={() => false}
        onResponderGrant={begin}
        onResponderMove={move}
        onResponderRelease={release}
        onResponderTerminate={end}
        style={[styles.pad, error ? { borderColor: colors.danger } : null]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg ref={svg} width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
            <Rect width={WIDTH} height={HEIGHT} fill="#FFFFFF" />
            {lines.map((line, index) => (
              <Path key={index} d={line} stroke="#111827" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            ))}
          </Svg>
          {lines.length === 0 ? <Text style={styles.hint}>Sign here</Text> : null}
        </View>
      </View>
      {error ? <Message kind="error">{error}</Message> : null}
      <View style={styles.row}>
        <View style={styles.action}>
          <Button title="Undo" secondary onPress={() => onChange(strokes.slice(0, -1))} />
        </View>
        <View style={styles.action}>
          <Button title="Clear" secondary onPress={() => onChange([])} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  // An outline, not a border: a border would shift the drawing away from the finger.
  pad: { width: '100%', aspectRatio: WIDTH / HEIGHT, outlineWidth: 1, outlineColor: colors.border, outlineStyle: 'solid' },
  hint: { position: 'absolute', top: '40%', left: 16, fontSize: 16, color: '#6B7280' },
  row: { flexDirection: 'row', gap: 12 },
  action: { flex: 1 },
});
