import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BazHeader } from '@/components/layout/BazHeader';
import api from '@/services/api';
import { COLORS, QUERY_KEYS } from '@/constants';
import { Order, OrderStatus } from '@/utils/types';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: COLORS.TEXT_DIM,
  confirmed: COLORS.GOLD,
  processing: '#4ECDC4',
  shipped: '#45B7D1',
  delivered: COLORS.GREEN,
  cancelled: COLORS.RED_LIGHT,
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'confirmed',
  confirmed: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
};

export default function AdminOrdersScreen() {
  const queryClient = useQueryClient();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } =
    useInfiniteQuery({
      queryKey: [QUERY_KEYS.ADMIN_ORDERS],
      queryFn: async ({ pageParam = 1 }) => {
        const res = await api.get(`/admin/orders?page=${pageParam}&limit=20`);
        return res.data;
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage: any) => {
        const { page, pages } = lastPage.pagination;
        return page < pages ? page + 1 : undefined;
      },
    });

  const orders: Order[] = data?.pages.flatMap((p: any) => p.data) || [];

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api.put(`/admin/orders/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_ORDERS] }),
    onError: () => Alert.alert('ERROR', 'Failed to update order status'),
  });

  const handleAdvance = (order: Order) => {
    const next = NEXT_STATUS[order.status as OrderStatus];
    if (!next) return;
    Alert.alert(
      'UPDATE STATUS',
      `Move order to "${next.toUpperCase()}"?`,
      [
        { text: 'CANCEL', style: 'cancel' },
        { text: 'CONFIRM', onPress: () => updateStatus({ id: order._id, status: next }) },
      ]
    );
  };

  const renderOrder = useCallback(({ item }: { item: Order }) => {
    const statusColor = STATUS_COLORS[item.status as OrderStatus] || COLORS.TEXT_DIM;
    const nextStatus = NEXT_STATUS[item.status as OrderStatus];
    const user = (item as any).userId;

    return (
      <View
        style={{
          backgroundColor: COLORS.SURFACE,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: COLORS.BORDER,
          padding: 14,
          marginHorizontal: 16,
          marginVertical: 4,
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 1 }}>
              #{item._id.slice(-8).toUpperCase()}
            </Text>
            {user && (
              <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13, marginTop: 2 }}>
                {user.name}
              </Text>
            )}
          </View>
          <Text style={{ color: COLORS.GOLD, fontSize: 18, fontWeight: '900' }}>
            ${item.total.toFixed(2)}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View
            style={{
              borderWidth: 1,
              borderColor: statusColor,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 3,
            }}
          >
            <Text style={{ color: statusColor, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
              {item.status.toUpperCase()}
            </Text>
          </View>

          <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12 }}>
            {item.items.length} item{item.items.length > 1 ? 's' : ''}
          </Text>

          {nextStatus && (
            <TouchableOpacity
              onPress={() => handleAdvance(item)}
              style={{
                backgroundColor: COLORS.GOLD,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 4,
              }}
            >
              <Text style={{ color: COLORS.BLACK, fontSize: 11, fontWeight: '900', letterSpacing: 1 }}>
                → {nextStatus.toUpperCase()}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11 }}>
          {new Date(item.createdAt).toLocaleString()}
        </Text>
      </View>
    );
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="ORDERS" showBack />

      <FlashList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item._id}
        estimatedItemSize={150}
        contentContainerStyle={{ paddingVertical: 12 }}
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.GOLD} />
        }
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 2 }}>
              {orders.length} ORDERS
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 14 }}>NO ORDERS FOUND</Text>
          </View>
        }
      />
    </View>
  );
}
