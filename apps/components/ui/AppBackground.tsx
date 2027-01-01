import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BACKDROP } from '@/constants/design';
import { useTheme } from '@/hooks/useTheme';
import { Star } from './Ornament';

/** Quiet green backdrop. Its large star gives the glass above it something to blur. */
export function AppBackground({ children, style, ...props }: ViewProps) {
  const { dark } = useTheme();
  const tone = dark ? BACKDROP.dark : BACKDROP.light;
  return (
    <LinearGradient colors={tone.ground} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.fill}>
      <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, s.clip]}>
        <View style={s.far}><Star size={1180} color={tone.far} /></View>
        <View style={s.near}><Star size={640} color={tone.near} /></View>
        <View style={s.low}><Star size={520} color={tone.near} /></View>
      </View>
      <View style={[s.fill, style]} {...props}>{children}</View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  clip: { overflow: 'hidden' },
  far: { position: 'absolute', top: -420, right: -420 },
  near: { position: 'absolute', top: -150, right: -150 },
  low: { position: 'absolute', bottom: -210, left: -190 },
});
