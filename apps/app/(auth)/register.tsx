import React, { useState } from 'react';
import * as Haptics from 'expo-haptics';
import { AuthScreen } from '@/components/AuthScreen';
import { TextField } from '@/components/ui/TextField';
import { authErrorText } from '@/constants/strings';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';

export default function RegisterScreen() {
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const { t } = useTheme();
  const set = (key: keyof typeof form) => (value: string) => setForm((previous) => ({ ...previous, [key]: value }));

  const submit = async () => {
    if (busy) return;
    if (Object.values(form).some((value) => !value.trim())) { setError(t.errFillAll); return; }
    if (form.password.length < 8) { setError(t.errShort); return; }
    if (form.password !== form.password2) { setError(t.errMismatch); return; }
    setBusy(true);
    setError('');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await register(form);
    } catch (cause) {
      setError(cause instanceof Error ? authErrorText(cause.message, t) : t.errConnection);
    }
    setBusy(false);
  };

  return (
    <AuthScreen title={t.signUpTitle} body={t.signUpBody} action={t.signUp} busy={busy} error={error} onSubmit={() => { void submit(); }} switchText={t.haveAccount} switchAction={t.signIn} switchHref="/(auth)/login">
      <TextField label={t.username} value={form.username} onChangeText={set('username')} autoComplete="username" />
      <TextField label={t.email} value={form.email} onChangeText={set('email')} autoComplete="email" keyboardType="email-address" />
      <TextField label={t.password} hint={t.passwordHint} value={form.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" />
      <TextField label={t.passwordRepeat} value={form.password2} onChangeText={set('password2')} secureTextEntry autoComplete="new-password" returnKeyType="go" onSubmitEditing={() => { void submit(); }} />
    </AuthScreen>
  );
}
