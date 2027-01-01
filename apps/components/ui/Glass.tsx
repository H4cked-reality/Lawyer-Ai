import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { GLASS } from '@/constants/design';
import { useTheme } from '@/hooks/useTheme';

/**
 * Frosted backing for any surface: put it first inside a view with the same radius.
 * Web text inputs beside it need `position: 'relative'` to stay above it.
 * `dense` is for panels that float over text; `tint` replaces the default wash.
 */
export function GlassLayer({ radius, dense = false, tint }: { radius: number; dense?: boolean; tint?: string }) {
  const { dark } = useTheme();
  const glass = dark ? GLASS.dark : GLASS.light;
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, boxShadow: glass.shadow }]}>
      <View style={[StyleSheet.absoluteFill, s.clip, { borderRadius: radius }]}>
        {/* On web BlurView adds a grey wash of its own, so the filter is applied directly there. */}
        {Platform.OS === 'web'
          ? <View style={[StyleSheet.absoluteFill, WEB_BLUR]} />
          : <BlurView intensity={dense ? 90 : 55} tint={dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: tint ?? (dense ? glass.dense : glass.wash) }]} />
        <LinearGradient colors={tint ? glass.tintedSheen : glass.sheen} locations={[0, 0.45, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      </View>
      {/* Bright rim where light catches the edge of the glass. */}
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: 1, borderColor: glass.rim, boxShadow: glass.edge } as ViewStyle]} />
    </View>
  );
}

const WEB_BLUR = { backdropFilter: 'blur(22px) saturate(170%)' } as ViewStyle;
const s = StyleSheet.create({ clip: { overflow: 'hidden' } });
