import React, { useEffect } from 'react';
import { PointerEvent, Pressable, StyleSheet, View, ViewStyle, useWindowDimensions } from 'react-native';
import Animated, { Easing, SharedValue, interpolate, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SKY, WIDE_BREAKPOINT } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';
import { useTheme } from '@/hooks/useTheme';
import { Star } from '@/components/ui/Ornament';

type Tone = { day: string; dusk: string; night: string };
type Motion = { night: SharedValue<number>; x: SharedValue<number>; y: SharedValue<number> };

/** Eight-pointed star whose colour and rotation follow the day/night progress. */
function SkyStar({ size, tone, turn, depth, motion }: { size: number; tone: Tone; turn: number; depth: number; motion: Motion }) {
  const place = useAnimatedStyle(() => ({
    transform: [
      { translateX: motion.x.value * depth },
      { translateY: motion.y.value * depth },
      { rotate: `${motion.night.value * turn}deg` },
    ],
  }));
  const fill = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(motion.night.value, [0, 0.5, 1], [tone.day, tone.dusk, tone.night]) }));
  const square = { width: size * 0.7, height: size * 0.7 };
  return (
    <Animated.View style={[s.layer, place]}>
      <Animated.View style={[s.square, square, fill]} />
      <Animated.View style={[s.square, square, s.turned, fill]} />
    </Animated.View>
  );
}

// Small night stars, as fractions of the screen.
const STARS = [
  { left: '4%', top: '9%', size: 16 },
  { left: '11%', top: '30%', size: 9 },
  { left: '19%', top: '8%', size: 11 },
  { left: '6%', top: '54%', size: 12 },
  { left: '47%', top: '62%', size: 14 },
] as const;

/** Where the sun sits on phones; the form leaves room for it. */
export const SUN_TOP = 158;

/** Full-screen login backdrop: a sun by day that is eclipsed into a crescent by night. Pressing it switches the theme. */
export function SkyScene({ children }: { children: React.ReactNode }) {
  const { dark, setDark } = usePreferences();
  const { t } = useTheme();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const night = useSharedValue(dark ? 1 : 0);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const motion = { night, x, y };
  const wide = width >= WIDE_BREAKPOINT;
  const narrow = width < 1180;
  const sun = !wide ? 104 : narrow ? 170 : 236;
  const center: ViewStyle = wide ? { left: '29%', top: '35%' } : { left: '50%', top: SUN_TOP };

  useEffect(() => {
    const target = dark ? 1 : 0;
    night.value = reduceMotion ? target : withTiming(target, { duration: 800, easing: Easing.inOut(Easing.cubic) });
  }, [dark, night, reduceMotion]);

  // Layers lean towards the mouse by different amounts, which gives depth.
  const follow = (event: PointerEvent) => {
    if (reduceMotion || event.nativeEvent.pointerType !== 'mouse') return;
    x.value = withSpring(event.nativeEvent.clientX / width - 0.5, { damping: 30, stiffness: 90 });
    y.value = withSpring(event.nativeEvent.clientY / height - 0.5, { damping: 30, stiffness: 90 });
  };

  const sky = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(night.value, [0, 0.5, 1], [SKY.ground.day, SKY.ground.dusk, SKY.ground.night]) }));
  // The ink turns light early so the headline stays readable through dusk.
  const ink = useAnimatedStyle(() => ({ color: interpolateColor(night.value, [0, 0.3, 1], [SKY.ink.day, SKY.ink.dusk, SKY.ink.night]) }));
  const stars = useAnimatedStyle(() => ({ opacity: interpolate(night.value, [0.5, 1], [0, 1], 'clamp') }));
  // Coloured like the halo behind it, so the disc reads as a bite out of the sun.
  const shadow = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(night.value, [0, 0.5, 1], [SKY.inner.day, SKY.inner.dusk, SKY.inner.night]),
    transform: [
      { translateX: sun * 0.24 + x.value * 40 },
      { translateY: -sun * 0.16 + y.value * 40 },
      { scale: night.value },
    ],
  }));

  return (
    <Animated.View onPointerMove={follow} style={[s.scene, sky]}>
      <View aria-hidden pointerEvents="none" style={[s.center, center]}>
        <SkyStar size={sun * 5.4} tone={SKY.far} turn={45} depth={8} motion={motion} />
        <SkyStar size={sun * 3.5} tone={SKY.outer} turn={-45} depth={20} motion={motion} />
        <SkyStar size={sun * 2.2} tone={SKY.inner} turn={90} depth={40} motion={motion} />
        <SkyStar size={sun} tone={SKY.sun} turn={180} depth={40} motion={motion} />
        <Animated.View style={[s.square, { width: sun * 0.84, height: sun * 0.84, borderRadius: sun }, shadow]} />
      </View>
      {wide && (
        <>
          <Animated.View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, stars]}>
            {STARS.map((star) => <View key={star.left} style={[s.star, { left: star.left, top: star.top }]}><Star size={star.size} color={SKY.sun.night} /></View>)}
          </Animated.View>
          <View pointerEvents="none" style={s.copy}>
            <Animated.Text style={[s.title, narrow && s.titleNarrow, ink]}>{t.panelTitle}</Animated.Text>
            <Animated.Text style={[s.body, ink]}>{t.panelBody}</Animated.Text>
          </View>
        </>
      )}
      {children}
      {/* The labelled theme switch sits in the header, so this shortcut stays out of the tab order. */}
      {wide && (
        <View aria-hidden pointerEvents="box-none" style={[s.center, center]}>
          <Pressable focusable={false} tabIndex={-1} onPress={() => setDark(!dark)} style={{ width: sun, height: sun, borderRadius: sun }} />
        </View>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  scene: { flex: 1, overflow: 'hidden' },
  center: { position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center' },
  square: { position: 'absolute' },
  turned: { transform: [{ rotate: '45deg' }] },
  star: { position: 'absolute' },
  copy: { position: 'absolute', left: 48, bottom: 44, width: '48%' },
  title: { fontSize: 58, lineHeight: 63, fontWeight: '800', letterSpacing: -2, maxWidth: 600 },
  titleNarrow: { fontSize: 40, lineHeight: 45, letterSpacing: -1.3 },
  body: { fontSize: 17, lineHeight: 26, marginTop: 16, maxWidth: 400 },
});
