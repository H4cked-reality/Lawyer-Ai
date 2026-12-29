import React, { useState } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

type Props = PressableProps & {
  label?: string;
  variant?: 'primary' | 'soft' | 'ghost';
  style?: StyleProp<ViewStyle>;
  magnetic?: boolean;
};

const MotionPressable = Animated.createAnimatedComponent(Pressable);

export function AnimatedButton({
  label,
  children,
  variant = 'primary',
  style,
  magnetic = variant === 'primary',
  onPressIn,
  onPressOut,
  onPointerMove,
  onPointerLeave,
  onHoverIn,
  onHoverOut,
  onLayout,
  disabled,
  ...props
}: Props) {
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height });
    onLayout?.(event);
  };

  const handlePointerMove: NonNullable<PressableProps['onPointerMove']> = (event) => {
    onPointerMove?.(event);
    if (!magnetic || Platform.OS !== 'web' || reduceMotion || disabled || event.nativeEvent.pointerType !== 'mouse') return;
    const { offsetX, offsetY } = event.nativeEvent;
    x.value = withSpring(Math.max(-7, Math.min(7, (offsetX - size.width / 2) * 0.16)));
    y.value = withSpring(Math.max(-6, Math.min(6, (offsetY - size.height / 2) * 0.18)));
  };

  const handlePointerLeave: NonNullable<PressableProps['onPointerLeave']> = (event) => {
    x.value = withSpring(0);
    y.value = withSpring(0);
    onPointerLeave?.(event);
  };

  const foreground = variant === 'primary' ? (dark ? colors.background : '#FFFFFF') : colors.text;

  return (
    <MotionPressable
      {...props}
      accessibilityRole={props.accessibilityRole ?? 'button'}
      disabled={disabled}
      onLayout={handleLayout}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onHoverIn={(event) => {
        if (!reduceMotion && !disabled) scale.value = withSpring(1.025);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        scale.value = withSpring(1);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        if (!reduceMotion && !disabled) scale.value = withSpring(0.94);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.value = withSpring(1);
        onPressOut?.(event);
      }}
      style={[
        s.base,
        variant === 'primary' && { backgroundColor: colors.primary },
        variant === 'soft' && { backgroundColor: colors.primaryLight, borderColor: colors.border, borderWidth: 1 },
        variant === 'ghost' && s.ghost,
        disabled && { opacity: 0.58 },
        style,
        animatedStyle,
      ]}
    >
      {children ?? <Text style={[s.label, { color: foreground }]}>{label}</Text>}
    </MotionPressable>
  );
}

const s = StyleSheet.create({
  base: { minHeight: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  ghost: { backgroundColor: 'transparent' },
  label: { fontWeight: '700', fontSize: 15 },
});
