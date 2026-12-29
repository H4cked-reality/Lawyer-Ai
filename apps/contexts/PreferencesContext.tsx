import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'tk' | 'ru' | 'en';
type Preferences = { language: Language; setLanguage: (language: Language) => void; dark: boolean; setDark: (dark: boolean) => void };
const Context = createContext<Preferences | null>(null);
export function PreferencesProvider({ children }: { children: React.ReactNode }) {
 const [language, setLanguage] = useState<Language>('tk'); const [dark, setDark] = useState(true); const [ready, setReady] = useState(false);
 useEffect(() => { void Promise.all([AsyncStorage.getItem('language'), AsyncStorage.getItem('dark')]).then(([lang, theme]) => { if (lang === 'tk' || lang === 'ru' || lang === 'en') setLanguage(lang); if (theme !== null) setDark(theme === 'true'); }).finally(() => setReady(true)); }, []);
 useEffect(() => { if (ready) { void AsyncStorage.setItem('language', language); void AsyncStorage.setItem('dark', String(dark)); } }, [language, dark, ready]);
 const value = useMemo(() => ({ language, setLanguage, dark, setDark }), [language, dark]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function usePreferences() { const value = useContext(Context); if (!value) throw new Error('usePreferences must be inside PreferencesProvider'); return value; }
