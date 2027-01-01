import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WIDE_BREAKPOINT } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';
import { useTheme } from '@/hooks/useTheme';
import { SkyScene } from '@/components/SkyScene';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { GlassLayer } from '@/components/ui/Glass';
import { BrandMark } from '@/components/ui/Ornament';
import { LanguagePicker, ThemeToggle } from '@/components/ui/PreferenceControls';

interface Props {
  title: string;
  body: string;
  action: string;
  busy: boolean;
  error: string;
  onSubmit: () => void;
  switchText: string;
  switchAction: string;
  switchHref: '/(auth)/login' | '/(auth)/register';
  children: React.ReactNode;
}

export function AuthScreen({ title, body, action, busy, error, onSubmit, switchText, switchAction, switchHref, children }: Props) {
  const { colors, t } = useTheme();
  const { dark, setDark } = usePreferences();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;

  return (
    <SkyScene>
      <SafeAreaView style={[s.side, wide && s.sideWide]}>
        <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={[s.page, wide && s.pageWide]} keyboardShouldPersistTaps="handled">
            <View style={s.top}>
              <View style={s.brandRow}>
                <BrandMark size={30} />
                {width >= 380 && <Text style={[s.brand, { color: colors.text }]}>{t.brand}</Text>}
              </View>
              <View style={s.controls}>
                <LanguagePicker />
                <ThemeToggle />
              </View>
            </View>
            {!wide && <Pressable aria-hidden focusable={false} tabIndex={-1} onPress={() => setDark(!dark)} style={s.sunSpace} />}
            <View style={s.form}>
              <GlassLayer radius={34} />
              <View style={s.heading}>
                <Text accessibilityRole="header" style={[s.title, { color: colors.text }]}>{title}</Text>
                <Text style={[s.body, { color: colors.textLight }]}>{body}</Text>
              </View>
              {children}
              {error ? <Text accessibilityRole="alert" style={[s.error, { color: colors.error }]}>{error}</Text> : null}
              <AnimatedButton onPress={onSubmit} disabled={busy} accessibilityLabel={action} style={s.submit}>
                {busy ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={[s.submitText, { color: colors.onPrimary }]}>{action}</Text>}
              </AnimatedButton>
              <Text style={[s.switch, { color: colors.textLight }]}>
                {switchText} <Link href={switchHref} replace style={[s.link, { color: colors.primary }]}>{switchAction}</Link>
              </Text>
            </View>
            <Text style={[s.note, { color: colors.text }]}>{t.authNote}</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SkyScene>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  side: { flex: 1 },
  sideWide: { width: '46%', alignSelf: 'flex-end' },
  page: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 18, gap: 20 },
  pageWide: { paddingHorizontal: 28, paddingVertical: 24 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11, flexShrink: 1 },
  brand: { fontSize: 16, fontWeight: '700', flexShrink: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sunSpace: { width: 120, height: 136, alignSelf: 'center' },
  form: { width: '100%', maxWidth: 460, alignSelf: 'center', padding: 26, gap: 18 },
  heading: { gap: 7, marginBottom: 4 },
  title: { fontSize: 36, lineHeight: 41, fontWeight: '800', letterSpacing: -1.1 },
  body: { fontSize: 15, lineHeight: 22 },
  error: { fontSize: 14, lineHeight: 20 },
  submit: { minHeight: 50, marginTop: 4, borderRadius: 25 },
  submitText: { fontSize: 16, fontWeight: '600' },
  switch: { fontSize: 14, lineHeight: 22, textAlign: 'center' },
  link: { fontWeight: '600', textDecorationLine: 'underline' },
  note: { fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 400, alignSelf: 'center' },
});
