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

export default function RegisterScreen() {
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();

  const submit = async () => {
    if (Object.values(form).some((value) => !value.trim())) { setError('Complete each field to create your account.'); return; }
    if (form.password.length < 8) { setError('Use a password with at least 8 characters.'); return; }
    if (form.password !== form.password2) { setError('The passwords do not match yet.'); return; }
    setBusy(true); setError('');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try { await register(form); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Registration failed. Please try again.'); }
    finally { setBusy(false); }
  };

  const renderInput = (key: keyof typeof form, title: string, placeholder: string, secure = false, email = false) => <View key={key}>
    <Text style={[s.label, { color: colors.text }]}>{title}</Text>
    <View style={[s.field, { backgroundColor: dark ? 'rgba(11,18,32,.55)' : '#F3F5F8', borderColor: colors.border }]}><TextInput value={form[key]} onChangeText={(value) => setForm((previous) => ({ ...previous, [key]: value }))} placeholder={placeholder} placeholderTextColor={colors.textLight} secureTextEntry={secure} autoCapitalize="none" autoComplete={email ? 'email' : secure ? 'new-password' : 'username'} keyboardType={email ? 'email-address' : 'default'} style={[s.input, { color: colors.text }]} /></View>
  </View>;

  return <AppBackground><KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.duration(380)} style={s.hero}><View style={[s.mark, { backgroundColor: colors.glass, borderColor: colors.border }]}><Ionicons name="scale-outline" size={30} color={colors.primary} /></View><Text style={[s.brand, { color: colors.text }]}>Create your account</Text><Text style={[s.sub, { color: colors.textLight }]}>Keep your legal conversations together.</Text></Animated.View>
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(70).duration(380)} style={[s.card, { backgroundColor: colors.glass, borderColor: colors.border }]}>
      {renderInput('username', 'Username', 'Choose a username')}
      {renderInput('email', 'Email', 'you@example.com', false, true)}
      {renderInput('password', 'Password', 'At least 8 characters', true)}
      {renderInput('password2', 'Confirm password', 'Enter password again', true)}
      {error ? <Text accessibilityRole="alert" style={[s.error, { color: colors.error }]}>{error}</Text> : null}
      <AnimatedButton onPress={() => { void submit(); }} disabled={busy} style={[s.submit, { backgroundColor: colors.primary }]}>{busy ? <ActivityIndicator color={dark ? colors.background : '#FFFFFF'} /> : <><Text style={[s.submitText, { color: dark ? colors.background : '#FFFFFF' }]}>Create account</Text><Ionicons name="arrow-forward" size={18} color={dark ? colors.background : '#FFFFFF'} /></>}</AnimatedButton>
      <View style={s.switch}><Text style={[s.switchText, { color: colors.textLight }]}>Already registered? </Text><Link href="/(auth)/login" style={[s.link, { color: colors.primary }]}>Sign in</Link></View>
    </Animated.View>
  </ScrollView></KeyboardAvoidingView></AppBackground>;
}

const s = StyleSheet.create({
  root: { flex: 1 },
  page: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 28 },
  hero: { alignItems: 'center', marginBottom: 20 },
  mark: { width: 64, height: 64, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  brand: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 6 },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', borderRadius: 24, borderWidth: 1, padding: 20 },
  label: { fontSize: 12, fontWeight: '700', marginTop: 8, marginBottom: 7 },
  field: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 13, marginBottom: 7 },
  input: { minHeight: 46, fontSize: 14, outlineStyle: 'none' as never },
  error: { fontSize: 12, lineHeight: 18, marginTop: 8 },
  submit: { marginTop: 14, gap: 9 },
  submitText: { fontSize: 15, fontWeight: '800' },
  switch: { flexDirection: 'row', justifyContent: 'center', marginTop: 19 },
  switchText: { fontSize: 13 },
  link: { fontSize: 13, fontWeight: '700' },
});
