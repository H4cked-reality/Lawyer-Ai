import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, Platform, SafeAreaView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useChat } from '@/hooks/useChat';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatInput } from '@/components/chat/ChatInput';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { ChatSkeleton } from '@/components/chat/ChatSkeleton';
import { AppBackground } from '@/components/ui/AppBackground';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { getPalette } from '@/constants/design';
import * as Haptics from 'expo-haptics';
import { usePreferences } from '@/contexts/PreferencesContext';

const content = {
  tk: { menu: 'Söhbet taryhy', brand: 'Hukuk Maslahatçy', sub: 'TÜRKMENISTANYŇ HUKUK KÖMEKÇISI', title: 'Size nähili kömek edip bilerin?', body: 'Türkmenistanynyň kanunlary barada sorag beriň. Möhüm maglumatlary resmi çeşmelerden barlaň.', note: 'Emeli aňyň jogaby doly ýa-da täze bolman biler. Resmi çeşmeden barlaň.' },
  ru: { menu: 'История разговоров', brand: 'Hukuk Maslahatçy', sub: 'ЮРИДИЧЕСКАЯ ПОМОЩЬ ПО ТУРКМЕНИСТАНУ', title: 'Чем я могу помочь?', body: 'Задайте вопрос о законодательстве Туркменистана. Проверяйте важные сведения по официальным источникам.', note: 'Ответ ИИ может быть неполным или устаревшим. Проверяйте официальные источники.' },
  en: { menu: 'Chat history', brand: 'Hukuk Maslahatçy', sub: 'TURKMENISTAN LEGAL ASSISTANT', title: 'How can I help you?', body: 'Ask about the laws of Turkmenistan. Verify important details with official sources.', note: 'AI answers may be incomplete or outdated. Check official sources.' },
};

export default function ChatScreen() {
  const { sessions, currentSession, isLoading, isSending, loadSessions, createNewSession, loadSession, sendMessage, deleteSession } = useChat();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [isSidebarVisible, setSidebarVisible] = useState(false);
  const [draft, setDraft] = useState('');
  const [sessionError, setSessionError] = useState(false);
  const { language, dark } = usePreferences();
  const colors = getPalette(dark);
  const copy = content[language];
  const reduceMotion = useReducedMotion();
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => { void loadSessions(); }, [loadSessions]);
  const handleNewChat = useCallback(async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try { await createNewSession(); setSessionError(false); setSidebarVisible(false); }
    catch { setSessionError(true); }
  }, [createNewSession]);

  const handleSend = useCallback(async (message: string) => {
    Keyboard.dismiss();
    const session = currentSession ?? await createNewSession();
    await sendMessage(session.id, message, language);
    setSessionError(false);
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: !reduceMotion }), 120);
  }, [currentSession, createNewSession, sendMessage, language, reduceMotion]);

  return <AppBackground><SafeAreaView style={s.safe}><View style={s.layout}>
    {(wide || isSidebarVisible) && <>
      {!wide && <AnimatedButton magnetic={false} variant="ghost" accessibilityLabel={language === 'tk' ? 'Menýuny ýap' : language === 'ru' ? 'Закрыть меню' : 'Close menu'} style={s.overlay} onPress={() => setSidebarVisible(false)} />}
      <ChatSidebar sessions={sessions} currentSessionId={currentSession?.id} onSelectSession={(item) => { void loadSession(item.id); setSidebarVisible(false); }} onNewChat={handleNewChat} onDeleteSession={deleteSession} isVisible onClose={() => setSidebarVisible(false)} permanent={wide} isLoading={isLoading} />
    </>}
    <View style={s.main}>
      <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(220)} style={[s.header, { backgroundColor: colors.glass, borderBottomColor: colors.border }]}>
        {!wide && <AnimatedButton variant="soft" magnetic={false} accessibilityLabel={copy.menu} onPress={() => setSidebarVisible(true)} style={[s.iconButton, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}><Ionicons name="menu-outline" size={22} color={colors.text} /></AnimatedButton>}
        <View style={s.brand}><View style={[s.brandMark, { backgroundColor: colors.primaryLight }]}><Ionicons name="scale-outline" size={18} color={colors.primary} /></View><View><Text style={[s.brandName, { color: colors.text }]}>{copy.brand}</Text><Text style={[s.brandSub, { color: colors.textLight }]}>{copy.sub}</Text></View></View>
        <AnimatedButton variant="soft" accessibilityLabel={language === 'tk' ? 'Täze söhbet başlat' : language === 'ru' ? 'Начать новый разговор' : 'Start a new conversation'} disabled={isLoading} onPress={() => { void handleNewChat(); }} style={[s.iconButton, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}><Ionicons name="add-outline" size={24} color={colors.primary} /></AnimatedButton>
      </Animated.View>

      {isLoading ? <ChatSkeleton conversation={!!currentSession?.messages?.length} /> : currentSession?.messages?.length ? (
        <FlatList ref={flatListRef} data={currentSession.messages} keyExtractor={(message) => String(message.id)} renderItem={({ item, index }) => <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(Math.min(index * 28, 180)).duration(220)}><ChatMessage message={item} /></Animated.View>} contentContainerStyle={s.messages} showsVerticalScrollIndicator={false} onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: !reduceMotion })} />
      ) : (
        <View style={s.welcomeWrap}>
          <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(60).duration(380)} style={[s.heroIcon, { backgroundColor: colors.glass, borderColor: colors.border }]}><Ionicons name="scale-outline" size={36} color={colors.primary} /><View style={[s.heroSpark, { backgroundColor: colors.primary }]} /></Animated.View>
          <Animated.Text entering={reduceMotion ? undefined : FadeInUp.delay(100)} style={[s.eyebrow, { color: colors.primary }]}>{copy.sub}</Animated.Text>
          <Animated.Text entering={reduceMotion ? undefined : FadeInUp.delay(140)} style={[s.heroTitle, { color: colors.text }]}>{copy.title}</Animated.Text>
          <Animated.Text entering={reduceMotion ? undefined : FadeInUp.delay(180)} style={[s.heroCopy, { color: colors.textLight }]}>{copy.body}</Animated.Text>
        </View>
      )}

      {isSending && <TypingIndicator />}
      <View style={[s.composer, { borderTopColor: colors.border, backgroundColor: colors.glass }]}><ChatInput onSendMessage={handleSend} isSending={isSending || isLoading} initialMessage={draft} onDraftChange={setDraft} />{sessionError && <Text accessibilityRole="alert" style={[s.error, { color: colors.error }]}>{language === 'tk' ? 'Söhbet açylmady. Baglanyşygyňyzy barlaň.' : language === 'ru' ? 'Не удалось начать разговор. Проверьте подключение.' : 'Could not start a conversation. Check your connection.'}</Text>}<Text style={[s.disclaimer, { color: colors.textLight }]}>{copy.note}</Text></View>
    </View>
  </View></SafeAreaView></AppBackground>;
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  layout: { flex: 1, flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  header: { minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 17, borderBottomWidth: 1 },
  iconButton: { width: 44, minHeight: 44, borderRadius: 15, borderWidth: 1 },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontWeight: '700', fontSize: 14 },
  brandSub: { fontWeight: '700', fontSize: 8, letterSpacing: 1.1, marginTop: 3 },
  messages: { width: '100%', maxWidth: 980, alignSelf: 'center', paddingVertical: 18, paddingHorizontal: 12, flexGrow: 1 },
  welcomeWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 25, paddingVertical: 20 },
  heroIcon: { width: 76, height: 76, borderRadius: 26, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  heroSpark: { position: 'absolute', width: 8, height: 8, borderRadius: 4, top: 9, right: 11 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.7, textAlign: 'center' },
  heroTitle: { fontSize: 34, lineHeight: 40, textAlign: 'center', fontWeight: '800', marginTop: 12 },
  heroCopy: { textAlign: 'center', fontSize: 14, lineHeight: 22, maxWidth: 520, marginTop: 12, marginBottom: 22 },
  composer: { borderTopWidth: 1, paddingBottom: Platform.OS === 'web' ? 10 : 2 },
  disclaimer: { textAlign: 'center', fontSize: 10, paddingHorizontal: 14, paddingBottom: 6 },
  error: { textAlign: 'center', fontSize: 11, paddingHorizontal: 14, paddingBottom: 5 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(2,7,14,.6)', zIndex: 999, borderRadius: 0 },
});
