import React, { useState } from 'react';
import * as Haptics from 'expo-haptics';
import { AuthScreen } from '@/components/AuthScreen';
import { TextField } from '@/components/ui/TextField';
import { authErrorText } from '@/constants/strings';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { t } = useTheme();

  const submit = async () => {
    if (busy) return;
    if (!username.trim() || !password) { setError(t.errFillLogin); return; }
    setBusy(true);
    setError('');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await login(username.trim(), password);
    } catch (cause) {
      setError(cause instanceof Error ? authErrorText(cause.message, t) : t.errConnection);
    }
    setBusy(false);
  };

  return (
    <AuthScreen title={t.signInTitle} body={t.signInBody} action={t.signIn} busy={busy} error={error} onSubmit={() => { void submit(); }} switchText={t.noAccount} switchAction={t.signUp} switchHref="/(auth)/register">
      <TextField label={t.username} value={username} onChangeText={setUsername} autoComplete="username" returnKeyType="next" />
      <TextField label={t.password} value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" returnKeyType="go" onSubmitEditing={() => { void submit(); }} />
    </AuthScreen>
  );
}
