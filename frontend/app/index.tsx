import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { COLORS } from '@/constants';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;
    if (isAuthenticated) {
      router.replace('/user/home');
    } else {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, isHydrated]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.BLACK,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ActivityIndicator color={COLORS.GOLD} size="large" />
    </View>
  );
}
