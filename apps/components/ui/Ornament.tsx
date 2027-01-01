import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

/** Eight-pointed star built from two squares, so it needs no image or SVG. */
export function Star({ size, color }: { size: number; color: string }) {
  const square: ViewStyle = { position: 'absolute', width: size * 0.7, height: size * 0.7, backgroundColor: color };
  return (
    <View aria-hidden style={[s.mark, { width: size, height: size }]}>
      <View style={square} />
      <View style={[square, s.turned]} />
    </View>
  );
}

export function BrandMark({ size = 32, color, center }: { size?: number; color?: string; center?: string }) {
  const { colors } = useTheme();
  return (
    <View aria-hidden style={[s.mark, { width: size, height: size }]}>
      <View style={s.under}><Star size={size} color={color ?? colors.primary} /></View>
      <View style={[s.turned, { width: size * 0.26, height: size * 0.26, backgroundColor: center ?? colors.onPrimary }]} />
    </View>
  );
}

const s = StyleSheet.create({
  mark: { alignItems: 'center', justifyContent: 'center' },
  under: { position: 'absolute' },
  turned: { transform: [{ rotate: '45deg' }] },
});
