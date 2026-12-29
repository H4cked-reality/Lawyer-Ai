import React, { useEffect } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { ChatInput } from '@/components/chat/ChatInput';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatSkeleton } from '@/components/chat/ChatSkeleton';
import { useChat } from '@/hooks/useChat';
import { AppBackground } from '@/components/ui/AppBackground';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { getPalette } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';

export default function ChatSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number.parseInt(id ?? '', 10);
  const { currentSession, isLoading, isSending, loadSession, sendMessage } = useChat();
  const { language, dark } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (Number.isFinite(sessionId)) void loadSession(sessionId);
  }, [sessionId, loadSession]);

  const handleSendMessage = async (message: string) => {
    await sendMessage(sessionId, message, language);
  };

  if (isLoading) return <AppBackground><SafeAreaView style={s.container}><ChatSkeleton conversation /></SafeAreaView></AppBackground>;
  if (!currentSession) return <AppBackground><SafeAreaView style={[s.errorContainer, { backgroundColor: colors.background }]}>
    <Ionicons name="alert-circle-outline" size={54} color={colors.error} />
    <Text style={[s.errorText, { color: colors.textLight }]}>{language === 'tk' ? 'Söhbet tapylmady' : language === 'ru' ? 'Разговор не найден' : 'Conversation not found'}</Text>
    <AnimatedButton variant="soft" onPress={() => router.back()} style={[s.backAction, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}><Text style={[s.backText, { color: colors.text }]}>{language === 'tk' ? 'Yza dolan' : language === 'ru' ? 'Назад' : 'Go back'}</Text></AnimatedButton>
  </SafeAreaView></AppBackground>;

  return <AppBackground><SafeAreaView style={s.container}>
    <View style={[s.header, { borderBottomColor: colors.border, backgroundColor: colors.glass }]}>
      <AnimatedButton variant="soft" magnetic={false} accessibilityLabel={language === 'tk' ? 'Yza dolan' : language === 'ru' ? 'Назад' : 'Go back'} onPress={() => router.back()} style={[s.backButton, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}><Ionicons name="arrow-back" size={21} color={colors.primary} /></AnimatedButton>
      <Text style={[s.headerTitle, { color: colors.text }]} numberOfLines={1}>{currentSession.title}</Text>
      <View style={s.placeholder} />
    </View>
    <FlatList data={currentSession.messages} keyExtractor={(message) => String(message.id)} renderItem={({ item, index }) => <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(Math.min(index * 25, 180)).duration(220)}><ChatMessage message={item} /></Animated.View>} contentContainerStyle={s.messagesList} showsVerticalScrollIndicator={false} />
    <View style={[s.composer, { borderTopColor: colors.border, backgroundColor: colors.glass }]}><ChatInput onSendMessage={handleSendMessage} isSending={isSending || isLoading} /></View>
  </SafeAreaView></AppBackground>;
}

const s = StyleSheet.create({
  container: { flex: 1 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 16, marginTop: 12, marginBottom: 20 },
  backAction: { paddingHorizontal: 18, borderWidth: 1 },
  backText: { fontSize: 14, fontWeight: '700' },
  header: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, borderBottomWidth: 1 },
  backButton: { width: 42, minHeight: 42, borderWidth: 1, borderRadius: 14 },
  headerTitle: { fontSize: 15, fontWeight: '700', flex: 1, textAlign: 'center', marginHorizontal: 12 },
  placeholder: { width: 42 },
  messagesList: { width: '100%', maxWidth: 980, alignSelf: 'center', paddingVertical: 16, flexGrow: 1 },
  composer: { borderTopWidth: 1 },
});
