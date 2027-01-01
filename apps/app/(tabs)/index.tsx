import React, { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ChatInput } from '@/components/chat/ChatInput';
import { ChatSidebar, sessionTitle } from '@/components/chat/ChatSidebar';
import { ChatSkeleton } from '@/components/chat/ChatSkeleton';
import { MessageList } from '@/components/chat/MessageList';
import { Welcome } from '@/components/chat/Welcome';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { AppBackground } from '@/components/ui/AppBackground';
import { WIDE_BREAKPOINT } from '@/constants/design';
import { useChat } from '@/hooks/useChat';
import { useTheme } from '@/hooks/useTheme';
import { ChatSession } from '@/types';

export default function ChatScreen() {
  const { sessions, currentSession, isLoading, isSending, loadSessions, createNewSession, clearSession, loadSession, sendMessage, deleteSession } = useChat();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_BREAKPOINT;
  const { colors, language, t } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState<{ sessionId?: number; text: string } | null>(null);

  useEffect(() => { void loadSessions(); }, [loadSessions]);

  const newChat = () => {
    clearSession();
    setFailed(false);
    setMenuOpen(false);
  };

  const openSession = async (session: ChatSession) => {
    setMenuOpen(false);
    setFailed(false);
    setOpening(true);
    await loadSession(session.id);
    setOpening(false);
  };

  const send = async (text: string) => {
    Keyboard.dismiss();
    setDraft('');
    setFailed(false);
    setPending({ sessionId: currentSession?.id, text });
    try {
      const session = currentSession ?? await createNewSession();
      setPending({ sessionId: session.id, text });
      await sendMessage(session.id, text, language);
    } catch {
      // Give the question back unless the user has started another one.
      setDraft((current) => current || text);
      setFailed(true);
    }
    setPending(null);
  };

  const messages = currentSession?.messages ?? [];
  const pendingText = pending && pending.sessionId === currentSession?.id ? pending.text : undefined;
  const title = currentSession && messages.length ? sessionTitle(currentSession.title, t) : t.brand;

  return (
    <AppBackground style={s.root}>
      {wide || menuOpen ? (
        <>
          {!wide && <Pressable accessibilityRole="button" accessibilityLabel={t.close} style={s.overlay} onPress={() => setMenuOpen(false)} />}
          <ChatSidebar
            sessions={sessions}
            currentSessionId={currentSession?.id}
            onSelectSession={(session) => { void openSession(session); }}
            onNewChat={newChat}
            onDeleteSession={deleteSession}
            onClose={() => setMenuOpen(false)}
            permanent={wide}
            isLoading={isLoading}
          />
        </>
      ) : null}
      <SafeAreaView style={s.main}>
        <KeyboardAvoidingView style={s.main} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {(!wide || messages.length > 0) && (
            <View style={s.header}>
              {!wide && <AnimatedButton variant="ghost" accessibilityLabel={t.history} onPress={() => setMenuOpen(true)} style={s.icon}><Ionicons name="menu-outline" size={24} color={colors.text} /></AnimatedButton>}
              <Text numberOfLines={1} style={[s.title, wide && s.titleWide, { color: colors.text }]}>{title}</Text>
              {!wide && <AnimatedButton variant="ghost" accessibilityLabel={t.newChat} onPress={newChat} style={s.icon}><Ionicons name="create-outline" size={22} color={colors.text} /></AnimatedButton>}
            </View>
          )}
          {opening ? <ChatSkeleton /> : messages.length || pendingText ? <MessageList key={currentSession?.id ?? 'new'} messages={messages} pending={pendingText} /> : <Welcome onPick={setDraft} />}
          <ChatInput value={draft} onChangeText={setDraft} onSend={(text) => { void send(text); }} isSending={isSending || !!pending || opening} error={failed ? t.sendFailed : undefined} />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppBackground>
  );
}

const s = StyleSheet.create({
  root: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  icon: { width: 44 },
  title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  titleWide: { textAlign: 'left', paddingHorizontal: 16 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(4,12,9,.55)', zIndex: 999 },
});
