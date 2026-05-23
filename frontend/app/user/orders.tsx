import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BazHeader } from '@/components/layout/BazHeader';
import { useMyOrders } from '@/hooks/useOrders';
import { COLORS } from '@/constants';
import { Order, OrderStatus } from '@/utils/types';

const STATUS_CONFIG: Record<OrderStatus, { color: string; emoji: string }> = {
  pending: { color: COLORS.TEXT_DIM, emoji: '⏳' },
  confirmed: { color: COLORS.GOLD, emoji: '✅' },
  processing: { color: '#4ECDC4', emoji: '⚙️' },
  shipped: { color: '#45B7D1', emoji: '🚀' },
  delivered: { color: COLORS.GREEN, emoji: '🎯' },
  cancelled: { color: COLORS.RED_LIGHT, emoji: '❌' },
};

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useMyOrders();

  const orders: Order[] = data?.pages.flatMap((p) => p.data) || [];

  const renderOrder = useCallback(({ item }: { item: Order }) => {
    const sc = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
    return (
      <TouchableOpacity
        onPress={() => router.push(`/user/order/${item._id}`)}
        style={{
          backgroundColor: COLORS.SURFACE,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: COLORS.BORDER,
          padding: 16,
          marginHorizontal: 16,
          marginVertical: 4,
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 1 }}>
            #{item._id.slice(-8).toUpperCase()}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              borderWidth: 1,
              borderColor: sc.color,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 3,
            }}
          >
            <Text style={{ fontSize: 10 }}>{sc.emoji}</Text>
            <Text style={{ color: sc.color, fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>
            {item.items.length} item{item.items.length > 1 ? 's' : ''}
          </Text>
          <Text style={{ color: COLORS.GOLD, fontSize: 18, fontWeight: '700' }}>
            ${item.total.toFixed(2)}
          </Text>
        </View>

        <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11 }}>
          {new Date(item.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </TouchableOpacity>
    );
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="ORDERS" />

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 3 }}>
            LOADING ORDERS...
          </Text>
        </View>
      ) : (
        <FlashList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item._id}
          estimatedItemSize={120}
          contentContainerStyle={{ paddingVertical: 12 }}
          onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <View style={{ flex: 1, padding: 60, alignItems: 'center', gap: 12 }}>
              <Text style={{ fontSize: 40 }}>📦</Text>
              <Text style={{ color: COLORS.TEXT_DIM, fontSize: 14, letterSpacing: 2, textAlign: 'center' }}>
                NO ORDERS YET
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
