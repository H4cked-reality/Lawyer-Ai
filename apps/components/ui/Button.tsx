import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ title, onPress, variant = 'primary', size = 'medium', loading = false, disabled = false, style, textStyle, icon }) => {
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  const soft = variant === 'secondary' || variant === 'outline';
  const foreground = variant === 'danger' ? colors.error : variant === 'primary' ? (dark ? colors.background : '#FFFFFF') : colors.text;
  const variantStyle: ViewStyle = variant === 'danger'
    ? { backgroundColor: `${colors.error}12`, borderWidth: 1, borderColor: `${colors.error}44` }
    : variant === 'outline'
      ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary }
      : variant === 'secondary'
        ? { backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.border }
        : { backgroundColor: colors.primary };
  return <AnimatedButton onPress={onPress} disabled={disabled || loading} variant={soft || variant === 'danger' ? 'ghost' : 'primary'} style={[s.button, s[size], variantStyle, style]}>
    {loading ? <ActivityIndicator size="small" color={foreground} /> : <>{icon}<Text style={[s.text, s[`${size}Text`], { color: foreground }, textStyle]}>{title}</Text></>}
  </AnimatedButton>;
};

const s = StyleSheet.create({
  button: { borderRadius: 14, gap: 8 },
  small: { minHeight: 36, paddingHorizontal: 12, borderRadius: 11 },
  medium: { minHeight: 44, paddingHorizontal: 16 },
  large: { minHeight: 52, paddingHorizontal: 22, borderRadius: 17 },
  text: { textAlign: 'center' },
  smallText: { fontSize: 12, fontWeight: '600' },
  mediumText: { fontSize: 14, fontWeight: '700' },
  largeText: { fontSize: 16, fontWeight: '700' },
});
