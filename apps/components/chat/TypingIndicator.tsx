import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { BrandMark } from '@/components/ui/Ornament';

/** The brand star turns while the answer is being written. */
export function TypingIndicator() {
  const turn = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const { colors, t } = useTheme();

  useEffect(() => {
    if (reduceMotion) return;
    turn.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(turn);
  }, [turn, reduceMotion]);

  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 90}deg` }] }));
  return (
    <View style={s.row} accessibilityRole="progressbar" accessibilityLabel={t.thinking}>
      <Animated.View style={style}><BrandMark size={22} /></Animated.View>
      <Text style={[s.label, { color: colors.textLight }]}>{t.thinking}…</Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  label: { fontSize: 15 },
});
