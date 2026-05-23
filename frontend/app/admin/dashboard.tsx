import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import api from '@/services/api';
import { BazHeader } from '@/components/layout/BazHeader';
import { COLORS, QUERY_KEYS } from '@/constants';
import { Analytics } from '@/utils/types';

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.ANALYTICS],
    queryFn: async (): Promise<{ data: Analytics }> => {
      const res = await api.get('/admin/analytics');
      return res.data;
    },
    staleTime: 60 * 1000,
  });

  const analytics = data?.data;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="COMMAND CENTER" showBack />

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 3 }}>
            ADMIN DASHBOARD
          </Text>
          <Text style={{ color: COLORS.GOLD, fontSize: 22, fontWeight: '900', marginTop: 4 }}>
            MARKET INTEL
          </Text>
        </View>

        {isLoading ? (
          <Text style={{ color: COLORS.TEXT_MUTED }}>LOADING...</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Animated.View entering={FadeInDown}>
              <Text style={{ color: COLORS.GOLD }}>
                Revenue: ${analytics?.totalRevenue ?? 0}
              </Text>
            </Animated.View>
          </View>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <TouchableOpacity onPress={() => router.push('/admin/products')}>
            <Text style={{ color: COLORS.TEXT }}>Products</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}