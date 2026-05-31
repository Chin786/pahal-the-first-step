import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { ROLE_HOME_ROUTES } from '@/constants/roles.constants';

export default function Index() {
  const { isAuthenticated, user, isInitialized } = useAuthStore();

  // Wait for AsyncStorage to rehydrate — show spinner, not blank/crash
  if (!isInitialized) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#DC2626" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (user?.role) {
    return <Redirect href={ROLE_HOME_ROUTES[user.role] as never} />;
  }

  return <Redirect href="/(auth)/welcome" />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
