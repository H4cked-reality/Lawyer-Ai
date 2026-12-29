import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { AppBackground } from '@/components/ui/AppBackground';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

export default function ModalScreen() {
  const { dark, language } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();
  const copy = language === 'tk'
    ? { title: 'Hukuk maglumatlary', body: 'Bu kömekçi maglumat berme üçin niýetlenendir. Möhüm kararlar üçin hereket edýän kanunlary we resmi çeşmeleri barlaň.', close: 'Ýap' }
    : language === 'ru'
      ? { title: 'Юридическая информация', body: 'Помощник предоставляет справочную информацию. Для важных решений проверяйте действующие законы и официальные источники.', close: 'Закрыть' }
      : { title: 'Legal information', body: 'This assistant provides general information. Check current laws and official sources before making important decisions.', close: 'Close' };
  return <AppBackground><SafeAreaView style={s.page}>
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.duration(260)} style={[s.card, { backgroundColor: colors.glass, borderColor: colors.border }]}>
      <View style={[s.icon, { backgroundColor: colors.primaryLight }]}><Ionicons name="information-circle-outline" size={28} color={colors.primary} /></View>
      <Text style={[s.title, { color: colors.text }]}>{copy.title}</Text>
      <Text style={[s.body, { color: colors.textLight }]}>{copy.body}</Text>
      <AnimatedButton onPress={() => router.back()} style={[s.close, { backgroundColor: colors.primary }]}><Text style={[s.closeText, { color: dark ? colors.background : '#FFFFFF' }]}>{copy.close}</Text></AnimatedButton>
    </Animated.View>
  </SafeAreaView></AppBackground>;
}

const s = StyleSheet.create({
  page: { flex: 1, justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', alignItems: 'center', borderRadius: 26, borderWidth: 1, padding: 26 },
  icon: { width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  title: { fontSize: 23, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 22, textAlign: 'center', marginTop: 11 },
  close: { alignSelf: 'stretch', marginTop: 22 },
  closeText: { fontSize: 14, fontWeight: '700' },
});
