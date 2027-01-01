import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Animated, { SlideInLeft, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS } from '@/constants/design';
import type { Strings } from '@/constants/strings';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { ChatSession } from '@/types';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { GlassLayer } from '@/components/ui/Glass';
import { BrandMark } from '@/components/ui/Ornament';
import { LanguagePicker } from '@/components/ui/PreferenceControls';
import { SkeletonRow } from '@/components/ui/Skeleton';

interface Props {
  sessions: ChatSession[];
  currentSessionId?: number;
  onSelectSession: (session: ChatSession) => void;
  onNewChat: () => void;
  onDeleteSession: (id: number) => Promise<void>;
  onClose: () => void;
  permanent?: boolean;
  isLoading?: boolean;
}

/** The API names untouched conversations "New Chat" in every language. */
export const sessionTitle = (title: string, t: Strings) => (title === 'New Chat' ? t.newChat : title);

function groupByAge(sessions: ChatSession[], t: Strings) {
  const midnight = new Date().setHours(0, 0, 0, 0);
  const weekAgo = midnight - 6 * 86_400_000;
  const groups = [
    { label: t.today, items: [] as ChatSession[] },
    { label: t.week, items: [] as ChatSession[] },
    { label: t.older, items: [] as ChatSession[] },
  ];
  for (const session of sessions) {
    const time = new Date(session.updated_at).getTime();
    groups[time >= midnight ? 0 : time >= weekAgo ? 1 : 2].items.push(session);
  }
  return groups.filter((group) => group.items.length);
}

export function ChatSidebar({ sessions, currentSessionId, onSelectSession, onNewChat, onDeleteSession, onClose, permanent = false, isLoading = false }: Props) {
  const { user } = useAuth();
  const { colors, t } = useTheme();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const groups = useMemo(() => {
    const needle = query.toLowerCase().trim();
    return groupByAge(sessions.filter((session) => sessionTitle(session.title, t).toLowerCase().includes(needle)), t);
  }, [sessions, query, t]);

  return (
    <Animated.View
      entering={reduceMotion || permanent ? undefined : SlideInLeft.duration(200)}
      style={[s.sidebar, !permanent && s.drawer, { width: permanent ? 292 : Math.min(width * 0.88, 340) }]}
    >
      <GlassLayer radius={RADIUS.lg} dense={!permanent} />
      <SafeAreaView edges={['top', 'bottom', 'left']} style={s.inner}>
        <View style={s.top}>
          <BrandMark size={30} />
          <Text style={[s.brand, { color: colors.text }]}>{t.brand}</Text>
          {!permanent && <AnimatedButton variant="ghost" accessibilityLabel={t.close} onPress={onClose} style={s.icon}><Ionicons name="close" size={22} color={colors.text} /></AnimatedButton>}
        </View>

        <AnimatedButton accessibilityLabel={t.newChat} onPress={onNewChat} style={s.new}>
          <Ionicons name="add" size={20} color={colors.onPrimary} />
          <Text style={[s.newText, { color: colors.onPrimary }]}>{t.newChat}</Text>
        </AnimatedButton>

        <View style={[s.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={17} color={colors.textLight} />
          <TextInput value={query} onChangeText={setQuery} placeholder={t.search} placeholderTextColor={colors.textLight} accessibilityLabel={t.search} style={[s.searchInput, { color: colors.text }]} />
          {query ? <AnimatedButton variant="ghost" accessibilityLabel={t.close} onPress={() => setQuery('')} style={s.icon}><Ionicons name="close" size={17} color={colors.textLight} /></AnimatedButton> : null}
        </View>

        <ScrollView style={s.list} keyboardShouldPersistTaps="handled" contentContainerStyle={s.listContent}>
          {isLoading && !sessions.length ? (
            <View accessibilityLabel={t.loading}><SkeletonRow compact /><SkeletonRow compact /><SkeletonRow compact /></View>
          ) : groups.length ? groups.map((group) => (
            <View key={group.label} style={s.group}>
              <Text accessibilityRole="header" style={[s.groupLabel, { color: colors.textLight }]}>{group.label}</Text>
              {group.items.map((item) => (
                <SessionRow key={item.id} title={sessionTitle(item.title, t)} active={item.id === currentSessionId} onOpen={() => onSelectSession(item)} onDelete={() => onDeleteSession(item.id)} />
              ))}
            </View>
          )) : <Text style={[s.empty, { color: colors.textLight }]}>{query ? t.noMatch : t.noChats}</Text>}
        </ScrollView>

        <View style={[s.footer, { borderTopColor: colors.border }]}>
          <LanguagePicker />
          <AnimatedButton variant="ghost" accessibilityLabel={`${t.account}: ${user?.username ?? ''}`} onPress={() => { onClose(); router.push('/(tabs)/about'); }} style={s.profile}>
            <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}><Text style={[s.initial, { color: colors.primary }]}>{user?.username?.slice(0, 1).toUpperCase() ?? '?'}</Text></View>
            <View style={s.userCopy}>
              <Text numberOfLines={1} style={[s.userName, { color: colors.text }]}>{user?.username ?? t.account}</Text>
              <Text style={[s.userHint, { color: colors.textLight }]}>{t.settings}</Text>
            </View>
            <Ionicons name="settings-outline" size={19} color={colors.textLight} />
          </AnimatedButton>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

function SessionRow({ title, active, onOpen, onDelete }: { title: string; active: boolean; onOpen: () => void; onDelete: () => Promise<void> }) {
  const { colors, t } = useTheme();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const remove = async () => {
    setBusy(true);
    setFailed(false);
    try { await onDelete(); }
    catch { setFailed(true); setBusy(false); }
  };

  if (asking) {
    return (
      <View style={[s.ask, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <Text accessibilityRole="alert" style={[s.askText, { color: failed ? colors.error : colors.text }]}>{failed ? t.deleteFailed : t.deleteAsk}</Text>
        <Text numberOfLines={1} style={[s.askTitle, { color: colors.textLight }]}>{title}</Text>
        <View style={s.askActions}>
          <AnimatedButton variant="soft" disabled={busy} onPress={() => { void remove(); }} style={s.askButton}><Text style={[s.askLabel, { color: colors.error }]}>{t.delete}</Text></AnimatedButton>
          <AnimatedButton variant="ghost" disabled={busy} onPress={() => { setAsking(false); setFailed(false); }} style={s.askButton}><Text style={[s.askLabel, { color: colors.text }]}>{t.cancel}</Text></AnimatedButton>
        </View>
      </View>
    );
  }

  return (
    <View style={[s.item, active && { backgroundColor: colors.primaryLight }]}>
      <AnimatedButton variant="ghost" onPress={onOpen} accessibilityLabel={`${t.openChat}: ${title}`} accessibilityState={{ selected: active }} style={s.open}>
        <Text numberOfLines={1} style={[s.itemTitle, { color: colors.text }, active && s.itemActive]}>{title}</Text>
      </AnimatedButton>
      <AnimatedButton variant="ghost" accessibilityLabel={`${t.delete}: ${title}`} onPress={() => setAsking(true)} style={s.icon}><Ionicons name="trash-outline" size={17} color={colors.textLight} /></AnimatedButton>
    </View>
  );
}

const s = StyleSheet.create({
  sidebar: { margin: 12, marginRight: 0 },
  drawer: { position: 'absolute', top: 0, left: 0, bottom: 0, zIndex: 1000 },
  inner: { flex: 1, paddingHorizontal: 14, paddingTop: 16, paddingBottom: 10 },
  top: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 4, marginBottom: 14 },
  brand: { flex: 1, fontSize: 16, fontWeight: '700' },
  icon: { width: 44 },
  new: { gap: 7 },
  newText: { fontSize: 15, fontWeight: '600' },
  search: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, marginTop: 10, borderWidth: 1, borderRadius: RADIUS.pill },
  searchInput: { flex: 1, minWidth: 0, height: 42, fontSize: 15, outlineStyle: 'none' as never },
  list: { flex: 1, marginTop: 8 },
  listContent: { paddingBottom: 12 },
  group: { marginTop: 12 },
  groupLabel: { fontSize: 13, fontWeight: '600', paddingHorizontal: 10, marginBottom: 4 },
  item: { flexDirection: 'row', alignItems: 'center', borderRadius: RADIUS.md },
  open: { flex: 1, minWidth: 0, justifyContent: 'flex-start', paddingHorizontal: 10 },
  itemTitle: { flex: 1, fontSize: 15 },
  itemActive: { fontWeight: '600' },
  ask: { borderWidth: 1, borderRadius: RADIUS.md, padding: 10, marginVertical: 3 },
  askText: { fontSize: 14, fontWeight: '600' },
  askTitle: { fontSize: 13, marginTop: 2 },
  askActions: { flexDirection: 'row', gap: 6, marginTop: 8 },
  askButton: { flex: 1 },
  askLabel: { fontSize: 14, fontWeight: '600' },
  empty: { fontSize: 14, lineHeight: 21, padding: 10, marginTop: 8 },
  footer: { borderTopWidth: 1, paddingTop: 12, gap: 8 },
  profile: { gap: 10, paddingHorizontal: 6, paddingVertical: 6 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 15, fontWeight: '700' },
  userCopy: { flex: 1, minWidth: 0 },
  userName: { fontSize: 14, fontWeight: '600' },
  userHint: { fontSize: 13, marginTop: 1 },
});
