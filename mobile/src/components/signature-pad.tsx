import { useRef, useState } from 'react';
import type { Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from './ui';

// Lines are stored in this fixed size, so they fit the pad on any phone.
const WIDTH = 600;
const HEIGHT = 240;

export function SignatureDrawing({ strokes, ref }: { strokes: string[]; ref?: Ref<Svg> }) {
  return (
    <Svg ref={ref} width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <Rect width={WIDTH} height={HEIGHT} fill="#FFFFFF" />
      {strokes.map((stroke, index) => (
        <Path key={index} d={stroke} stroke="#111827" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
    </Svg>
  );
}

// Draws with the finger. Each stroke is an SVG path, so an old signature can be opened and changed.
export function SignaturePad({ strokes, onChange }: { strokes: string[]; onChange: (strokes: string[]) => void }) {
  const padWidth = useRef(WIDTH);
  const drawing = useRef('');
  const [current, setCurrent] = useState('');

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
    // Returning true stops a scroll view on Android from taking the touch in the middle of a stroke.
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
    <View
      accessible
      accessibilityLabel="Signature pad. Draw with your finger."
      testID="signature-pad"
      onLayout={({ nativeEvent }) => {
        padWidth.current = nativeEvent.layout.width;
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={begin}
      onResponderMove={move}
      onResponderRelease={release}
      onResponderTerminate={end}
      style={signatureBox.box}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <SignatureDrawing strokes={lines} />
        {lines.length === 0 ? <Text style={signatureBox.hint}>Sign here</Text> : null}
      </View>
    </View>
  );
}

export const signatureBox = StyleSheet.create({
  // An outline, not a border: a border would shift the drawing away from the finger.
  box: { width: '100%', aspectRatio: WIDTH / HEIGHT, outlineWidth: 1, outlineColor: colors.border, outlineStyle: 'solid' },
  hint: { position: 'absolute', top: '40%', left: 16, fontSize: 16, color: '#6B7280' },
});
