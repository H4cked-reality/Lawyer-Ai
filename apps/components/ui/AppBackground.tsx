import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getPalette } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';
export function AppBackground({ children, style, ...props }: ViewProps) {
 const { dark } = usePreferences();
 const colors = getPalette(dark);
 return <LinearGradient colors={dark ? [colors.background, '#101B2D', colors.background] : ['#F7F9FC', '#E8EDF4', colors.background]} style={[s.root, style]} {...props}><View pointerEvents="none" style={[s.goldGlow, { backgroundColor: colors.primaryLight }]}/><View pointerEvents="none" style={[s.blueGlow, { backgroundColor: dark ? 'rgba(63,111,164,.15)' : 'rgba(85,120,160,.08)' }]}/>{children}</LinearGradient>;
}
const s = StyleSheet.create({ root: { flex: 1, overflow: 'hidden' }, goldGlow: { position: 'absolute', width: 340, height: 340, borderRadius: 170, top: -160, right: -110 }, blueGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, bottom: -110, left: -100 } });
