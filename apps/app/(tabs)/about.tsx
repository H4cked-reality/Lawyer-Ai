import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RADIUS } from '@/constants/design';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { AppBackground } from '@/components/ui/AppBackground';
import { GlassLayer } from '@/components/ui/Glass';
import { LanguagePicker, ThemePicker } from '@/components/ui/PreferenceControls';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';

export default function AccountScreen() {
  const { user, logout } = useAuth();
  const { colors, t } = useTheme();
  const [asking, setAsking] = useState(false);
  const text = { color: colors.text };
  const muted = { color: colors.textLight };
  const line = { borderTopColor: colors.border };

  return (
    <AppBackground>
      <SafeAreaView style={s.fill}>
        <ScrollView contentContainerStyle={s.page}>
          <AnimatedButton variant="ghost" accessibilityLabel={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} style={s.back}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
            <Text style={[s.backText, text]}>{t.back}</Text>
          </AnimatedButton>

          <View style={s.profile}>
            <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}><Text style={[s.initial, { color: colors.primary }]}>{user?.username?.slice(0, 1).toUpperCase() ?? '?'}</Text></View>
            <View style={s.fill}>
              <Text accessibilityRole="header" numberOfLines={1} style={[s.name, text]}>{user?.username ?? t.account}</Text>
              <Text numberOfLines={1} style={[s.email, muted]}>{user?.email ?? ''}</Text>
            </View>
          </View>

          <Text accessibilityRole="header" style={[s.section, text]}>{t.settings}</Text>
          <View style={s.group}>
            <GlassLayer radius={RADIUS.lg} />
            <View style={s.row}><Text style={[s.label, text]}>{t.language}</Text><LanguagePicker /></View>
            <View style={[s.row, s.divided, line]}><Text style={[s.label, text]}>{t.appearance}</Text><ThemePicker /></View>
          </View>

          <Text accessibilityRole="header" style={[s.section, text]}>{t.about}</Text>
          <View style={s.group}>
            <GlassLayer radius={RADIUS.lg} />
            <View style={s.info}><Text style={[s.infoTitle, text]}>{t.aboutAnswersTitle}</Text><Text style={[s.infoText, muted]}>{t.aboutAnswers}</Text></View>
            <View style={[s.info, s.divided, line]}><Text style={[s.infoTitle, text]}>{t.aboutChatsTitle}</Text><Text style={[s.infoText, muted]}>{t.aboutChats}</Text></View>
          </View>

          {asking ? (
            <View style={s.signOut}>
              <Text accessibilityRole="alert" style={[s.label, text]}>{t.signOutAsk}</Text>
              <View style={s.actions}>
                <AnimatedButton variant="soft" onPress={() => { void logout(); }} style={s.action}><Text style={[s.actionText, { color: colors.error }]}>{t.signOut}</Text></AnimatedButton>
                <AnimatedButton variant="ghost" label={t.cancel} onPress={() => setAsking(false)} style={s.action} />
              </View>
            </View>
          ) : (
            <AnimatedButton variant="soft" onPress={() => setAsking(true)} style={[s.action, s.signOut]}><Text style={[s.actionText, { color: colors.error }]}>{t.signOut}</Text></AnimatedButton>
          )}
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  page: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  back: { alignSelf: 'flex-start', gap: 8, paddingHorizontal: 10, marginLeft: -10 },
  backText: { fontSize: 15, fontWeight: '500' },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 15, marginTop: 20 },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 25, fontWeight: '700' },
  name: { fontSize: 25, lineHeight: 31, fontWeight: '700' },
  email: { fontSize: 15, marginTop: 2 },
  section: { fontSize: 18, fontWeight: '700', marginTop: 36, marginBottom: 12 },
  group: { paddingHorizontal: 18, paddingVertical: 4 },
  divided: { borderTopWidth: 1 },
  row: { minHeight: 64, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 10 },
  label: { fontSize: 16 },
  info: { gap: 5, paddingVertical: 15 },
  infoTitle: { fontSize: 16, fontWeight: '600' },
  infoText: { fontSize: 15, lineHeight: 23 },
  signOut: { alignSelf: 'flex-start', marginTop: 28, gap: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { paddingHorizontal: 18 },
  actionText: { fontSize: 15, fontWeight: '600' },
});
