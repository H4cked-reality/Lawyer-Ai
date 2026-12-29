import { Stack, router, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PreferencesProvider, usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth();
  const { dark } = usePreferences();
  const colors = getPalette(dark);
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!isAuthenticated && !inAuthGroup) router.replace('/(auth)/login');
    else if (isAuthenticated && inAuthGroup) router.replace('/(tabs)');
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', animationDuration: 300 }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="chat/[id]" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PreferencesProvider><AuthProvider><RootLayoutNav /></AuthProvider></PreferencesProvider>
    </GestureHandlerRootView>
  );
}
