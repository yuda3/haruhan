import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Keep the original stored values in row-major order (four columns, three rows).
export const ZODIAC = [
  ['🐭', 'ねずみ'], ['🐮', 'うし'], ['🐯', 'とら'], ['🐰', 'うさぎ'],
  ['🐲', 'りゅう'], ['🐍', 'へび'], ['🐴', 'うま'], ['🐑', 'ひつじ'],
  ['🐵', 'さる'], ['🐔', 'にわとり'], ['🐶', 'いぬ'], ['🐷', 'ぶた'],
] as const;

export function ZodiacAvatar({ value, size, thumbsUp }: { value?: string; size: number; thumbsUp?: boolean }) {
  const index = ZODIAC.findIndex(([key]) => key === value);
  if (index < 0) return <Text style={{ fontSize: size * 0.65 }}>{value || '👤'}</Text>;

  return (
    <View style={{ width: size, height: size, overflow: 'hidden' }}>
      <Image
        source={thumbsUp ? require('../assets/zodiac-thumb.png') : require('../assets/zodiac.png')}
        accessible={false}
        resizeMode="stretch"
        fadeDuration={0}
        style={{
          position: 'absolute', width: size * 4, height: size * 3,
          left: -(index % 4) * size, top: -Math.floor(index / 4) * size,
        }}
      />
    </View>
  );
}

type PickerProps = {
  value?: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
};

export function ZodiacPicker({ value, onSelect, disabled }: PickerProps) {
  return (
    <View style={styles.grid}>
      {ZODIAC.map(([key, label]) => {
        const selected = value === key;
        return (
          <View key={key} style={styles.cell}>
            <TouchableOpacity
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: selected, disabled: !!disabled }}
              disabled={disabled}
              style={[styles.tile, selected && styles.selected]}
              onPress={() => onSelect(key)}
            >
              <ZodiacAvatar value={key} size={48} />
              {selected && <Text style={styles.check}>✓</Text>}
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { width: '100%', maxWidth: 340, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '25%', padding: 2 },
  tile: {
    minHeight: 60, alignItems: 'center', justifyContent: 'center',
    borderRadius: 16, backgroundColor: '#FFFAF4', borderWidth: 2, borderColor: '#EBDDD2',
  },
  selected: { backgroundColor: '#FFE1D5', borderColor: '#C54431' },
  check: {
    position: 'absolute', top: -2, right: -2, backgroundColor: '#B63926',
    borderRadius: 9, width: 18, lineHeight: 18, textAlign: 'center', color: 'white', fontSize: 13,
  },
});
