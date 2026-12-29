import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { getPalette } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';

function TypingDot({ value, reduceMotion, color }: { value: SharedValue<number>; reduceMotion: boolean; color: string }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: reduceMotion ? 0 : -value.value * 5 }], opacity: 0.55 + value.value * 0.45 }));
  return <Animated.View style={[s.dot, { backgroundColor: color }, style]} />;
}

export const TypingIndicator = () => {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const { dark, language } = usePreferences();
  const colors = getPalette(dark);

  useEffect(() => {
    if (reduceMotion) return;
    const dots = [dot1, dot2, dot3];
    const timers = dots.map((value, index) => setTimeout(() => {
      value.value = withRepeat(withSequence(
        withTiming(1, { duration: 310, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 310, easing: Easing.inOut(Easing.ease) }),
      ), -1, false);
    }, index * 140));
    return () => { timers.forEach((timer) => clearTimeout(timer)); dots.forEach((dot) => cancelAnimation(dot)); };
  }, [dot1, dot2, dot3, reduceMotion]);

  const thinking = language === 'tk' ? 'Taýýarlanýar' : language === 'ru' ? 'Готовлю ответ' : 'Preparing an answer';
  return <View style={[s.container, { borderColor: colors.border, backgroundColor: colors.glass }]} accessibilityRole="progressbar" accessibilityLabel={thinking}>
    {[dot1, dot2, dot3].map((dot, index) => <TypingDot key={index} value={dot} reduceMotion={reduceMotion} color={colors.primary} />)}
    <Text style={[s.label, { color: colors.textLight }]}>{thinking}</Text>
  </View>;
};

const s = StyleSheet.create({
  container: { flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', paddingHorizontal: 13, paddingVertical: 10, gap: 7, borderWidth: 1, borderRadius: 16, marginHorizontal: 14, marginBottom: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  label: { fontSize: 11, marginLeft: 3 },
});
