import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  text?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'large', color, text, fullScreen = false }) => {
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  return <View style={[s.container, fullScreen && s.fullScreen, fullScreen && { backgroundColor: colors.background }]}>
    <ActivityIndicator size={size} color={color ?? colors.primary} />
    {text && <Text style={[s.text, { color: colors.textLight }]}>{text}</Text>}
  </View>;
};

const s = StyleSheet.create({
  container: { padding: 20, alignItems: 'center', justifyContent: 'center' },
  fullScreen: { flex: 1 },
  text: { marginTop: 12, fontSize: 14, textAlign: 'center' },
});
