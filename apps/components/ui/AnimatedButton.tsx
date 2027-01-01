import React, { useState } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { RADIUS } from '@/constants/design';
import { useTheme } from '@/hooks/useTheme';

type Props = Omit<PressableProps, 'style'> & {
  label?: string;
  variant?: 'primary' | 'soft' | 'ghost';
  style?: StyleProp<ViewStyle>;
};

const MotionPressable = Animated.createAnimatedComponent(Pressable);

export function AnimatedButton({ label, children, variant = 'primary', style, onPressIn, onPressOut, onHoverIn, onHoverOut, disabled, ...props }: Props) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const showHover = hovered && !disabled;

  return (
    <MotionPressable
      {...props}
      accessibilityRole={props.accessibilityRole ?? 'button'}
      disabled={disabled}
      onHoverIn={(event) => { setHovered(true); onHoverIn?.(event); }}
      onHoverOut={(event) => { setHovered(false); onHoverOut?.(event); }}
      onPressIn={(event) => {
        if (!reduceMotion) scale.value = withTiming(0.98, { duration: 80 });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.value = withTiming(1, { duration: 120 });
        onPressOut?.(event);
      }}
      style={[
        s.base,
        variant === 'primary' && { backgroundColor: colors.primary, boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.35), 0 6px 16px rgba(8,62,44,0.18)' },
        variant === 'soft' && { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
        style,
        showHover && (variant === 'primary' ? s.primaryHover : { backgroundColor: colors.primaryLight }),
        disabled && s.disabled,
        animatedStyle,
      ]}
    >
      {children ?? <Text style={[s.label, { color: variant === 'primary' ? colors.onPrimary : colors.text }]}>{label}</Text>}
    </MotionPressable>
  );
}

const s = StyleSheet.create({
  base: { minHeight: 44, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  primaryHover: { opacity: 0.9 },
  disabled: { opacity: 0.5 },
  label: { fontWeight: '600', fontSize: 15 },
});
