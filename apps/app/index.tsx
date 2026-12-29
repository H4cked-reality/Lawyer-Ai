// app/index.tsx
import { useAuth } from '@/contexts/AuthContext';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { usePreferences } from '@/contexts/PreferencesContext';
import { getPalette } from '@/constants/design';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();
  const { dark } = usePreferences();
  const colors = getPalette(dark);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
