import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatInput } from '@/components/chat/ChatInput';
import { sessionTitle } from '@/components/chat/ChatSidebar';
import { ChatSkeleton } from '@/components/chat/ChatSkeleton';
import { MessageList } from '@/components/chat/MessageList';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { AppBackground } from '@/components/ui/AppBackground';
import { useChat } from '@/hooks/useChat';
import { useTheme } from '@/hooks/useTheme';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

export default function ChatSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number.parseInt(id ?? '', 10);
  const { currentSession, isSending, loadSession, sendMessage } = useChat();
  const { colors, language, t } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (Number.isFinite(sessionId)) await loadSession(sessionId);
      if (active) setLoaded(true);
    };
    void load();
    return () => { active = false; };
  }, [sessionId, loadSession]);

  const send = async (text: string) => {
    setDraft('');
    setFailed(false);
    setPending(text);
    try {
      await sendMessage(sessionId, text, language);
    } catch {
      setDraft((current) => current || text);
      setFailed(true);
    }
    setPending(undefined);
  };

  return (
    <AppBackground>
      <SafeAreaView style={s.fill}>
        <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.header}>
            <AnimatedButton variant="ghost" accessibilityLabel={t.back} onPress={goBack} style={s.icon}><Ionicons name="arrow-back" size={22} color={colors.text} /></AnimatedButton>
            <Text numberOfLines={1} style={[s.title, { color: colors.text }]}>{currentSession ? sessionTitle(currentSession.title, t) : ''}</Text>
            <View style={s.icon} />
          </View>
          {!loaded ? <ChatSkeleton /> : currentSession ? (
            <>
              <MessageList messages={currentSession.messages} pending={pending} />
              <ChatInput value={draft} onChangeText={setDraft} onSend={(text) => { void send(text); }} isSending={isSending} error={failed ? t.sendFailed : undefined} />
            </>
          ) : (
            <View style={s.missing}>
              <Text style={[s.missingText, { color: colors.text }]}>{t.notFound}</Text>
              <AnimatedButton variant="soft" label={t.back} onPress={goBack} style={s.missingAction} />
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppBackground>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  icon: { width: 44 },
  title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  missingText: { fontSize: 18, fontWeight: '600' },
  missingAction: { paddingHorizontal: 20 },
});
