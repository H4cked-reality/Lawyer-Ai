import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut, Layout, SlideInLeft, SlideOutLeft, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ChatSession } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { getPalette } from '@/constants/design';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { SkeletonRow } from '@/components/ui/Skeleton';
import { usePreferences, Language } from '@/contexts/PreferencesContext';

interface Props {
  sessions: ChatSession[];
  currentSessionId?: number;
  onSelectSession: (session: ChatSession) => void;
  onNewChat: () => void;
  onDeleteSession: (id: number) => void | Promise<void>;
  isVisible: boolean;
  onClose: () => void;
  permanent?: boolean;
  isLoading?: boolean;
}

const labels = {
  tk: { close: 'Ýap', newChat: 'Täze söhbet', search: 'Söhbet gözle', recent: 'SOŇKY SÖHBETLER', preferences: 'SAZLAMALAR', themeDark: 'Garaňky tema', themeLight: 'Ýagty tema', appearance: 'Tema', delete: 'Poz', holdDelete: 'Pozmak üçin basyp saklaň', tapAgain: 'Pozmak üçin ýene basyň', retryDelete: 'Pozup bolmady. Gaýtadan synanyşyň.', noMatch: 'Gabat gelýän söhbet ýok.', empty: 'Söhbetleriňiz şu ýerde görkeziler.', account: 'Hasap', signedIn: 'Hasaba girildi', logout: 'Ulgamdan çyk', language: 'Dil' },
  ru: { close: 'Закрыть', newChat: 'Новый разговор', search: 'Найти разговор', recent: 'НЕДАВНИЕ РАЗГОВОРЫ', preferences: 'НАСТРОЙКИ', themeDark: 'Тёмная тема', themeLight: 'Светлая тема', appearance: 'Оформление', delete: 'Удалить', holdDelete: 'Удерживайте, чтобы удалить', tapAgain: 'Нажмите ещё раз для удаления', retryDelete: 'Не удалось удалить. Попробуйте ещё раз.', noMatch: 'Разговоры не найдены.', empty: 'Здесь появятся ваши разговоры.', account: 'Аккаунт', signedIn: 'Вход выполнен', logout: 'Выйти', language: 'Язык' },
  en: { close: 'Close', newChat: 'New conversation', search: 'Search conversations', recent: 'RECENT CONVERSATIONS', preferences: 'PREFERENCES', themeDark: 'Dark theme', themeLight: 'Light theme', appearance: 'Appearance', delete: 'Delete', holdDelete: 'Hold to delete', tapAgain: 'Tap again to delete', retryDelete: 'Delete failed. Try again.', noMatch: 'No matching conversations.', empty: 'Your conversations will appear here.', account: 'Your account', signedIn: 'Signed in', logout: 'Sign out', language: 'Language' },
};

export const ChatSidebar: React.FC<Props> = ({ sessions, currentSessionId, onSelectSession, onNewChat, onDeleteSession, isVisible, onClose, permanent = false, isLoading = false }) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, dark, setDark } = usePreferences();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const copy = labels[language];
  const colors = getPalette(dark);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<TextInput>(null);
  const filtered = useMemo(() => sessions.filter((session) => session.title.toLowerCase().includes(query.toLowerCase().trim())), [sessions, query]);

  useEffect(() => {
    if (!searchOpen) return;
    const frame = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [searchOpen]);

  if (!isVisible && !permanent) return null;
  const entering = reduceMotion || permanent ? undefined : SlideInLeft.springify();
  const exiting = reduceMotion || permanent ? undefined : SlideOutLeft.springify();

  return (
    <Animated.View entering={entering} exiting={exiting} style={[s.sidebar, permanent && s.permanent, { width: permanent ? 286 : Math.min(width * 0.88, 360), backgroundColor: colors.sidebar, borderRightColor: colors.border }]}>
      <View style={s.top}>
        <View style={[s.brandMark, { backgroundColor: colors.primaryLight }]}><Ionicons name="scale-outline" size={19} color={colors.primary} /></View>
        <View style={s.brandCopy}><Text style={[s.brand, { color: colors.text }]}>Hukuk Maslahatçy</Text><Text style={[s.sub, { color: colors.textLight }]}>{language === 'tk' ? 'SÖHBEDETIŇIZIŇ TARYHY' : language === 'ru' ? 'ИСТОРИЯ РАЗГОВОРОВ' : 'YOUR CHAT HISTORY'}</Text></View>
        {!permanent && <AnimatedButton variant="ghost" accessibilityLabel={copy.close} onPress={onClose} style={s.close}><Ionicons name="close" size={22} color={colors.text} /></AnimatedButton>}
      </View>

      <AnimatedButton disabled={isLoading} onPress={onNewChat} style={[s.new, { backgroundColor: colors.primary }]}>
        <Ionicons name="add" size={20} color={dark ? colors.background : '#FFFFFF'} />
        <Text style={[s.newText, { color: dark ? colors.background : '#FFFFFF' }]}>{copy.newChat}</Text>
      </AnimatedButton>

      <Animated.View layout={reduceMotion ? undefined : Layout.springify()} style={s.recentHeader}>
        {!searchOpen && <Text style={[s.section, { color: colors.textLight }]}>{copy.recent}</Text>}
        {searchOpen ? (
          <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(150)} exiting={reduceMotion ? undefined : FadeOut.duration(100)} style={[s.searchExpanded, { backgroundColor: colors.glass, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={17} color={colors.textLight} />
            <TextInput ref={searchRef} value={query} onChangeText={setQuery} placeholder={copy.search} placeholderTextColor={colors.textLight} style={[s.searchInput, { color: colors.text }]} accessibilityLabel={copy.search} returnKeyType="search" />
            <AnimatedButton variant="ghost" accessibilityLabel={copy.close} onPress={() => { setQuery(''); setSearchOpen(false); }} style={s.searchClose}><Ionicons name="close" size={18} color={colors.textLight} /></AnimatedButton>
          </Animated.View>
        ) : (
          <AnimatedButton variant="ghost" accessibilityLabel={copy.search} onPress={() => setSearchOpen(true)} style={[s.searchToggle, { backgroundColor: colors.glass, borderColor: colors.border }]}><Ionicons name="search-outline" size={17} color={colors.textLight} /></AnimatedButton>
        )}
      </Animated.View>

      <ScrollView style={s.list} keyboardShouldPersistTaps="handled" contentContainerStyle={s.listContent}>
        {isLoading && sessions.length === 0 ? (
          <View accessibilityLabel="Loading conversations"><SkeletonRow compact /><SkeletonRow compact /><SkeletonRow compact /></View>
        ) : filtered.length ? filtered.map((item) => {
          const active = currentSessionId === item.id;
          return (
            <View key={item.id} style={[s.item, active && { backgroundColor: colors.primaryLight }]}>
              <AnimatedButton magnetic={false} variant="ghost" onPress={() => onSelectSession(item)} accessibilityLabel={`Open conversation: ${item.title}`} style={s.select}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={active ? colors.primary : colors.textLight} />
                <Text numberOfLines={2} style={[s.itemTitle, { color: active ? colors.text : colors.textLight, fontWeight: active ? '600' : '400' }]}>{item.title}</Text>
              </AnimatedButton>
              <HoldToConfirmButton title={item.title} copy={copy} color={colors.error} onConfirm={() => onDeleteSession(item.id)} />
            </View>
          );
        }) : (
          <Text style={[s.empty, { color: colors.textLight }]}>{query ? copy.noMatch : copy.empty}</Text>
        )}
      </ScrollView>

      <Text style={[s.section, s.preferencesHeading, { color: colors.textLight }]}>{copy.preferences}</Text>
      <View style={s.preference}>
        <Ionicons name={dark ? 'moon-outline' : 'sunny-outline'} size={18} color={colors.primary} />
        <Text style={[s.prefText, { color: colors.text }]}>{copy.appearance}</Text>
        <Text style={[s.prefValue, { color: colors.textLight }]}>{dark ? copy.themeDark : copy.themeLight}</Text>
        <Switch accessibilityLabel={copy.appearance} value={dark} onValueChange={setDark} trackColor={{ false: colors.border, true: colors.primaryLight }} thumbColor={dark ? colors.primary : colors.textLight} />
      </View>
      <View style={s.languages}>
        <Ionicons name="language-outline" size={18} color={colors.primary} />
        {(['tk', 'ru', 'en'] as Language[]).map((code) => <AnimatedButton key={code} variant="ghost" magnetic={false} accessibilityLabel={`${copy.language}: ${code.toUpperCase()}`} accessibilityState={{ selected: language === code }} onPress={() => setLanguage(code)} style={[s.lang, { borderColor: language === code ? colors.primary : colors.border, backgroundColor: language === code ? colors.primaryLight : 'transparent' }]}><Text style={[s.langText, { color: language === code ? colors.primary : colors.textLight }]}>{code.toUpperCase()}</Text></AnimatedButton>)}
      </View>
      <View style={[s.profile, { borderTopColor: colors.border }]}>
        <View style={[s.avatar, { backgroundColor: colors.primaryLight }]}><Text style={[s.avatarText, { color: colors.primary }]}>{user?.username?.slice(0, 1).toUpperCase() ?? 'U'}</Text></View>
        <View style={s.userCopy}><Text style={[s.userName, { color: colors.text }]} numberOfLines={1}>{user?.username ?? copy.account}</Text><Text style={[s.email, { color: colors.textLight }]} numberOfLines={1}>{user?.email ?? copy.signedIn}</Text></View>
        <AnimatedButton variant="ghost" accessibilityLabel={copy.logout} onPress={() => { void logout(); }} style={s.logout}><Ionicons name="log-out-outline" size={20} color={colors.textLight} /></AnimatedButton>
      </View>
    </Animated.View>
  );
};

function HoldToConfirmButton({ title, copy, color, onConfirm }: { title: string; copy: (typeof labels)['en']; color: string; onConfirm: () => void | Promise<void> }) {
  const [armed, setArmed] = useState(false);
  const [failed, setFailed] = useState(false);
  const progress = useSharedValue(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didHoldConfirm = useRef(false);
  const confirm = async () => {
    if (didHoldConfirm.current) return;
    didHoldConfirm.current = true;
    setArmed(false);
    setFailed(false);
    try {
      await onConfirm();
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
      didHoldConfirm.current = false;
      setFailed(true);
      setArmed(true);
      progress.value = withTiming(0, { duration: 120 });
    }
  };
  useEffect(() => () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    if (armTimer.current) clearTimeout(armTimer.current);
  }, []);

  const fill = useAnimatedStyle(() => ({ width: progress.value * 40 }));
  return (
    <AnimatedButton
      variant="ghost"
      magnetic={false}
      accessibilityLabel={`${copy.delete}: ${title}`}
      accessibilityHint={failed ? copy.retryDelete : armed ? copy.tapAgain : copy.holdDelete}
      onPressIn={() => {
        didHoldConfirm.current = false;
        setFailed(false);
        progress.value = withTiming(1, { duration: 850 });
        holdTimer.current = setTimeout(() => { void confirm(); }, 850);
      }}
      onPressOut={() => {
        if (holdTimer.current) clearTimeout(holdTimer.current);
        if (!didHoldConfirm.current) progress.value = withTiming(0, { duration: 150 });
      }}
      onPress={() => {
        if (didHoldConfirm.current) return;
        if (armed) {
          if (armTimer.current) clearTimeout(armTimer.current);
          void confirm();
          return;
        }
        setArmed(true);
        armTimer.current = setTimeout(() => setArmed(false), 3500);
      }}
      style={[s.delete, { borderColor: armed ? `${color}55` : 'transparent', backgroundColor: armed ? `${color}12` : 'transparent' }]}
    >
      <Animated.View pointerEvents="none" style={[s.deleteFill, { backgroundColor: `${color}22` }, fill]} />
      <Ionicons name={armed || failed ? 'alert-circle-outline' : 'trash-outline'} size={17} color={color} />
    </AnimatedButton>
  );
}

const s = StyleSheet.create({
  sidebar: { position: 'absolute', top: 0, left: 0, bottom: 0, backgroundColor: '#101827', zIndex: 1000, padding: 19, paddingTop: Platform.OS === 'web' ? 23 : 42, borderRightWidth: 1 },
  permanent: { position: 'relative', top: undefined, left: undefined, bottom: undefined, zIndex: 1, paddingTop: 24 },
  top: { flexDirection: 'row', gap: 11, alignItems: 'center', marginBottom: 20 },
  brandMark: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  brandCopy: { flex: 1 },
  brand: { fontWeight: '700', fontSize: 16 },
  sub: { fontSize: 8, letterSpacing: 1.15, marginTop: 3 },
  close: { width: 42, minHeight: 42, borderRadius: 13 },
  new: { gap: 8, borderRadius: 15, minHeight: 48 },
  newText: { fontWeight: '700' },
  recentHeader: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 17 },
  section: { fontSize: 9, letterSpacing: 1.25, fontWeight: '800' },
  searchToggle: { width: 42, minHeight: 38, borderRadius: 12, borderWidth: 1 },
  searchExpanded: { flex: 1, height: 42, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 11, borderWidth: 1, borderRadius: 13 },
  searchInput: { flex: 1, minWidth: 0, height: 40, fontSize: 13, outlineStyle: 'none' as never },
  searchClose: { width: 36, minHeight: 36, borderRadius: 10 },
  list: { flex: 1, minHeight: 80 },
  listContent: { paddingTop: 5, paddingBottom: 6 },
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 46, borderRadius: 13, marginBottom: 4 },
  select: { flex: 1, minWidth: 0, flexDirection: 'row', justifyContent: 'flex-start', gap: 10, paddingHorizontal: 10, paddingVertical: 9, minHeight: 44, borderRadius: 13 },
  itemTitle: { flex: 1, fontSize: 13, lineHeight: 18, textAlign: 'left' },
  delete: { position: 'relative', overflow: 'hidden', width: 40, minHeight: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  deleteFill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  empty: { fontSize: 12, lineHeight: 19, padding: 10 },
  preferencesHeading: { marginTop: 16, marginBottom: 7 },
  preference: { justifyContent: 'flex-start', gap: 10, minHeight: 42, borderRadius: 11, paddingHorizontal: 2 },
  prefText: { fontSize: 12, flex: 1, textAlign: 'left' },
  prefValue: { fontSize: 10 },
  languages: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 6 },
  lang: { minHeight: 34, minWidth: 40, borderWidth: 1, borderRadius: 9, paddingHorizontal: 9 },
  langText: { fontSize: 10, fontWeight: '700' },
  profile: { flexDirection: 'row', gap: 9, alignItems: 'center', paddingTop: 13, borderTopWidth: 1, marginTop: 12 },
  avatar: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', fontSize: 15 },
  userCopy: { flex: 1, minWidth: 0 },
  userName: { fontWeight: '600', fontSize: 13 },
  email: { fontSize: 11, marginTop: 3 },
  logout: { width: 40, minHeight: 40, borderRadius: 12 },
});
