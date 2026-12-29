import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';
import { getPalette } from '@/constants/design';
import { AppBackground } from '@/components/ui/AppBackground';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { usePreferences } from '@/contexts/PreferencesContext';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();

  const submit = async () => {
    if (!username.trim() || !password) { setError('Enter your username and password to continue.'); return; }
    setBusy(true); setError('');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try { await login(username.trim(), password); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Sign in failed. Please try again.'); }
    finally { setBusy(false); }
  };

  return <AppBackground><KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.duration(380)} style={s.hero}>
      <View style={[s.mark, { backgroundColor: colors.glass, borderColor: colors.border }]}><Ionicons name="scale-outline" size={35} color={colors.primary} /></View>
      <Text style={[s.brand, { color: colors.text }]}>Hukuk Maslahatçy</Text><Text style={[s.eyebrow, { color: colors.primary }]}>TURKMENISTAN LEGAL AI</Text>
      <Text style={[s.heading, { color: colors.text }]}>Welcome back</Text><Text style={[s.subtitle, { color: colors.textLight }]}>Sign in to continue your conversations.</Text>
    </Animated.View>
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(80).duration(380)} style={[s.card, { backgroundColor: colors.glass, borderColor: colors.border }]}>
      <Text style={[s.label, { color: colors.text }]}>Username</Text>
      <View style={[s.field, { backgroundColor: dark ? 'rgba(11,18,32,.55)' : '#F3F5F8', borderColor: colors.border }]}><Ionicons name="person-outline" size={18} color={colors.textLight} /><TextInput value={username} onChangeText={setUsername} placeholder="Your username" placeholderTextColor={colors.textLight} autoCapitalize="none" autoComplete="username" returnKeyType="next" style={[s.input, { color: colors.text }]} /></View>
      <Text style={[s.label, { color: colors.text }]}>Password</Text>
      <View style={[s.field, { backgroundColor: dark ? 'rgba(11,18,32,.55)' : '#F3F5F8', borderColor: colors.border }]}><Ionicons name="lock-closed-outline" size={18} color={colors.textLight} /><TextInput value={password} onChangeText={setPassword} placeholder="Your password" placeholderTextColor={colors.textLight} secureTextEntry autoComplete="current-password" onSubmitEditing={() => { void submit(); }} style={[s.input, { color: colors.text }]} /></View>
      {error ? <Text accessibilityRole="alert" style={[s.error, { color: colors.error }]}>{error}</Text> : null}
      <AnimatedButton onPress={() => { void submit(); }} disabled={busy} style={[s.submit, { backgroundColor: colors.primary }]}>{busy ? <ActivityIndicator color={dark ? colors.background : '#FFFFFF'} /> : <><Text style={[s.submitText, { color: dark ? colors.background : '#FFFFFF' }]}>Sign in</Text><Ionicons name="arrow-forward" size={18} color={dark ? colors.background : '#FFFFFF'} /></>}</AnimatedButton>
      <View style={s.switch}><Text style={[s.switchText, { color: colors.textLight }]}>New here? </Text><Link href="/(auth)/register" style={[s.link, { color: colors.primary }]}>Create an account</Link></View>
    </Animated.View>
    <Text style={[s.legal, { color: colors.textLight }]}>By continuing, you understand AI guidance should be checked against current official law.</Text>
  </ScrollView></KeyboardAvoidingView></AppBackground>;
}

const s = StyleSheet.create({
  root: { flex: 1 },
  page: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 36 },
  hero: { alignItems: 'center', marginBottom: 27 },
  mark: { width: 76, height: 76, borderRadius: 25, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  brand: { fontSize: 20, fontWeight: '800' },
  eyebrow: { fontSize: 9, letterSpacing: 2, fontWeight: '800', marginTop: 6 },
  heading: { fontSize: 28, fontWeight: '800', marginTop: 26 },
  subtitle: { fontSize: 14, marginTop: 7 },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', borderRadius: 25, borderWidth: 1, padding: 21 },
  label: { fontSize: 12, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  field: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 14, borderRadius: 15, borderWidth: 1, marginBottom: 10 },
  input: { flex: 1, minHeight: 50, fontSize: 15, outlineStyle: 'none' as never },
  error: { fontSize: 12, lineHeight: 18, marginVertical: 8 },
  submit: { marginTop: 13, gap: 9 },
  submitText: { fontSize: 15, fontWeight: '800' },
  switch: { flexDirection: 'row', justifyContent: 'center', marginTop: 21 },
  switchText: { fontSize: 13 },
  link: { fontSize: 13, fontWeight: '700' },
  legal: { maxWidth: 380, alignSelf: 'center', textAlign: 'center', fontSize: 10, lineHeight: 16, marginTop: 19 },
});
