import React, { useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ChatSession } from '@/types';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { getPalette } from '@/constants/design';
import { usePreferences } from '@/contexts/PreferencesContext';

interface SessionListProps {
  sessions: ChatSession[];
  currentSessionId?: number;
  onSelectSession: (session: ChatSession) => void;
  onDeleteSession: (sessionId: number) => void;
  onNewChat: () => void;
}

export const SessionList: React.FC<SessionListProps> = ({ sessions, currentSessionId, onSelectSession, onDeleteSession, onNewChat }) => {
  const { dark, language } = usePreferences();
  const colors = getPalette(dark);
  const reduceMotion = useReducedMotion();
  const [armedId, setArmedId] = useState<number | null>(null);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deleteLabel = language === 'tk' ? 'Poz' : language === 'ru' ? 'Удалить' : 'Delete';
  const holdHint = language === 'tk' ? 'Pozmak üçin basyp saklaň' : language === 'ru' ? 'Удерживайте, чтобы удалить' : 'Hold to delete';

  const deleteOnTap = (session: ChatSession) => {
    if (armedId === session.id) {
      if (armTimer.current) clearTimeout(armTimer.current);
      setArmedId(null);
      onDeleteSession(session.id);
    } else {
      if (armTimer.current) clearTimeout(armTimer.current);
      setArmedId(session.id);
      armTimer.current = setTimeout(() => setArmedId(null), 3500);
    }
  };
  useEffect(() => () => { if (armTimer.current) clearTimeout(armTimer.current); }, []);
  const renderSession = ({ item, index }: { item: ChatSession; index: number }) => {
    const active = currentSessionId === item.id;
    const armed = armedId === item.id;
    return <Animated.View entering={reduceMotion ? undefined : FadeInUp.delay(Math.min(index * 25, 150)).duration(200)} style={[s.item, { backgroundColor: active ? colors.primaryLight : colors.glass, borderColor: colors.border }]}>
      <AnimatedButton variant="ghost" magnetic={false} onPress={() => onSelectSession(item)} accessibilityLabel={`Open conversation: ${item.title}`} style={s.select}>
        <Ionicons name="chatbubble-ellipses-outline" size={19} color={active ? colors.primary : colors.textLight} />
        <View style={s.info}><Text style={[s.title, { color: colors.text, fontWeight: active ? '700' : '500' }]} numberOfLines={1}>{item.title}</Text><Text style={[s.date, { color: colors.textLight }]}>{format(new Date(item.updated_at), 'MMM d, yyyy · h:mm a')}</Text></View>
      </AnimatedButton>
      <AnimatedButton variant="ghost" magnetic={false} accessibilityLabel={`${deleteLabel}: ${item.title}`} accessibilityHint={armed ? holdHint : `${holdHint}. Tap again to confirm.`} onPress={() => deleteOnTap(item)} onLongPress={() => { if (armTimer.current) clearTimeout(armTimer.current); setArmedId(null); onDeleteSession(item.id); }} delayLongPress={850} style={[s.delete, armed && { backgroundColor: `${colors.error}14` }]}>
        <Ionicons name={armed ? 'alert-circle-outline' : 'trash-outline'} size={17} color={colors.error} />
      </AnimatedButton>
    </Animated.View>;
  };

  return <FlatList data={sessions} keyExtractor={(item) => String(item.id)} renderItem={renderSession} contentContainerStyle={s.list} showsVerticalScrollIndicator={false} ListEmptyComponent={<View style={s.empty}><Ionicons name="chatbubbles-outline" size={42} color={colors.textLight} /><Text style={[s.emptyText, { color: colors.textLight }]}>{language === 'tk' ? 'Söhbet ýok' : language === 'ru' ? 'Пока нет разговоров' : 'No conversations yet'}</Text><AnimatedButton onPress={onNewChat} style={[s.newChat, { backgroundColor: colors.primary }]}><Text style={[s.newText, { color: dark ? colors.background : '#FFFFFF' }]}>{language === 'tk' ? 'Täze söhbet' : language === 'ru' ? 'Новый разговор' : 'Start a conversation'}</Text></AnimatedButton></View>} />;
};

const s = StyleSheet.create({
  list: { padding: 12, flexGrow: 1, gap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', borderRadius: 15, borderWidth: 1, padding: 5 },
  select: { flex: 1, minWidth: 0, justifyContent: 'flex-start', gap: 11, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 11 },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, marginBottom: 4 },
  date: { fontSize: 11 },
  delete: { width: 40, minHeight: 40, borderRadius: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 13 },
  emptyText: { fontSize: 14 },
  newChat: { paddingHorizontal: 18 },
  newText: { fontSize: 13, fontWeight: '700' },
});
