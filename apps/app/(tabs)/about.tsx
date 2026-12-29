import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { AppBackground } from '@/components/ui/AppBackground';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { useAuth } from '@/contexts/AuthContext';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

export default function AccountScreen() {
  const { user, logout } = useAuth();
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();
  const enter = reduceMotion ? undefined : FadeInUp.duration(320);
  const cardStyle = [s.card, { backgroundColor: colors.glass, borderColor: colors.border }];
  return <AppBackground><ScrollView contentContainerStyle={s.page} showsVerticalScrollIndicator={false}>
    <Animated.View entering={enter}><Text style={[s.eyebrow, { color: colors.primary }]}>YOUR SPACE</Text><Text style={[s.title, { color: colors.text }]}>Account</Text><Text style={[s.subtitle, { color: colors.textLight }]}>Manage your profile and understand how Hukuk Maslahatçy works.</Text></Animated.View>
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(50).duration(320)} style={[s.profile, { backgroundColor: colors.glass, borderColor: colors.border }]}><View style={[s.avatar, { backgroundColor: colors.primaryLight }]}><Text style={[s.initial, { color: colors.primary }]}>{user?.username?.slice(0, 1).toUpperCase() ?? 'U'}</Text></View><View style={{ flex: 1 }}><Text style={[s.name, { color: colors.text }]}>{user?.username ?? 'Account'}</Text><Text style={[s.email, { color: colors.textLight }]}>{user?.email ?? ''}</Text></View><Ionicons name="shield-checkmark-outline" size={21} color={colors.success} /></Animated.View>
    <Text style={[s.section, { color: colors.textLight }]}>ABOUT YOUR ASSISTANT</Text>
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(100).duration(320)} style={cardStyle}><View style={[s.icon, { backgroundColor: colors.primaryLight }]}><Ionicons name="sparkles-outline" size={21} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[s.cardTitle, { color: colors.text }]}>Turkmenistan legal guidance</Text><Text style={[s.cardCopy, { color: colors.textLight }]}>Ask questions, keep conversations, and explore common legal topics in one place.</Text></View></Animated.View>
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(150).duration(320)} style={cardStyle}><View style={[s.icon, { backgroundColor: colors.primaryLight }]}><Ionicons name="lock-closed-outline" size={21} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[s.cardTitle, { color: colors.text }]}>Your conversations</Text><Text style={[s.cardCopy, { color: colors.textLight }]}>Your chat history is linked to your account. Sign out on shared devices when you finish.</Text></View></Animated.View>
    <View style={[s.notice, { backgroundColor: dark ? 'rgba(217,164,65,.08)' : 'rgba(150,107,18,.08)', borderColor: dark ? 'rgba(217,164,65,.2)' : 'rgba(150,107,18,.2)' }]}><Ionicons name="warning-outline" size={20} color={colors.warning} /><Text style={[s.noticeText, { color: colors.textLight }]}>AI answers can be incomplete or outdated. Verify legal details with current official sources or a qualified lawyer.</Text></View>
    <AnimatedButton variant="soft" onPress={() => Alert.alert('Sign out?', 'You can sign back in any time.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => { void logout(); } }])} style={[s.logout, { borderColor: `${colors.error}40`, backgroundColor: `${colors.error}12` }]}><Ionicons name="log-out-outline" size={19} color={colors.error} /><Text style={[s.logoutText, { color: colors.error }]}>Sign out</Text></AnimatedButton>
    <Text style={[s.footer, { color: colors.textLight }]}>Hukuk Maslahatçy · Legal information assistant</Text>
  </ScrollView></AppBackground>;
}

const s = StyleSheet.create({
  page: { padding: 24, paddingTop: 32, paddingBottom: 38, gap: 13 },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: { fontSize: 32, fontWeight: '800', marginTop: 8 },
  subtitle: { fontSize: 14, lineHeight: 22, marginTop: 8, marginBottom: 6 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 16, borderRadius: 20, borderWidth: 1 },
  avatar: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  initial: { fontWeight: '800', fontSize: 22 },
  name: { fontWeight: '700', fontSize: 16 },
  email: { fontSize: 12, marginTop: 4 },
  section: { fontSize: 9, fontWeight: '800', letterSpacing: 1.7, marginTop: 11 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 15, borderRadius: 18, borderWidth: 1 },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  cardCopy: { fontSize: 12, lineHeight: 18, marginTop: 5 },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: 16, borderWidth: 1, marginTop: 2 },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 19 },
  logout: { justifyContent: 'center', gap: 9, marginTop: 8 },
  logoutText: { fontWeight: '700', fontSize: 14 },
  footer: { textAlign: 'center', fontSize: 10, marginTop: 10 },
});
