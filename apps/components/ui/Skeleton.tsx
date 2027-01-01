import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';

export function SkeletonBlock({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0.35);
  useEffect(() => {
    if (reduceMotion) {
      progress.value = 0.6;
      return;
    }
    progress.value = withRepeat(withTiming(0.9, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [progress, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  return <Animated.View aria-hidden style={[s.block, { backgroundColor: colors.border }, style, animatedStyle]} />;
}

export function SkeletonRow({ compact = false }: { compact?: boolean }) {
  return (
    <View style={s.row}>
      <SkeletonBlock style={[s.icon, compact && { width: 28, height: 28, borderRadius: 9 }]} />
      <View style={s.copy}>
        <SkeletonBlock style={[s.line, { width: compact ? '62%' : '76%' }]} />
        {!compact && <SkeletonBlock style={[s.line, s.shortLine]} />}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  block: { borderRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 10, marginBottom: 7 },
  icon: { width: 34, height: 34, borderRadius: 12 },
  copy: { flex: 1, gap: 7 },
  line: { width: '100%', height: 9, borderRadius: 5 },
  shortLine: { width: '42%', height: 7 },
});
