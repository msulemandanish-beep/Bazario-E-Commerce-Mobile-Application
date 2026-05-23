import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { BazHeader } from '@/components/layout/BazHeader';
import { BazButton } from '@/components/ui/BazButton';
import { useOrder, useCancelOrder } from '@/hooks/useOrders';
import { COLORS } from '@/constants';
import { OrderStatus } from '@/utils/types';

const TIMELINE: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'ORDER RECEIVED',
  confirmed: 'CONFIRMED',
  processing: 'PROCESSING',
  shipped: 'SHIPPED',
  delivered: 'DELIVERED',
  cancelled: 'CANCELLED',
};

const STATUS_EMOJI: Record<OrderStatus, string> = {
  pending: '⏳',
  confirmed: '✅',
  processing: '⚙️',
  shipped: '🚀',
  delivered: '🎯',
  cancelled: '❌',
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { data, isLoading } = useOrder(id);
  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();
  const order = data?.data;

  if (isLoading || !order) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
        <BazHeader title="ORDER" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 3 }}>LOADING...</Text>
        </View>
      </View>
    );
  }

  const currentStepIndex = TIMELINE.indexOf(order.status as OrderStatus);
  const isCancelled = order.status === 'cancelled';
  const canCancel = ['pending', 'confirmed'].includes(order.status);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="ORDER" showBack />

      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Order ID & Status */}
        <View
          style={{
            backgroundColor: COLORS.SURFACE,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: isCancelled ? COLORS.RED : COLORS.GOLD_DIM,
            padding: 16,
            gap: 10,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 2 }}>ORDER ID</Text>
            <Text style={{ color: COLORS.TEXT_DIM, fontSize: 12, fontWeight: '700' }}>
              #{order._id.slice(-10).toUpperCase()}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 28 }}>{STATUS_EMOJI[order.status as OrderStatus]}</Text>
            <View>
              <Text
                style={{
                  color: isCancelled ? COLORS.RED_LIGHT : COLORS.GOLD,
                  fontSize: 20,
                  fontWeight: '900',
                  letterSpacing: 2,
                }}
              >
                {STATUS_LABELS[order.status as OrderStatus]}
              </Text>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12 }}>
                {new Date(order.updatedAt).toLocaleString()}
              </Text>
            </View>
          </View>
          {order.trackingNumber && (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12, letterSpacing: 1 }}>TRACKING:</Text>
              <Text style={{ color: COLORS.GREEN, fontSize: 13, fontWeight: '700', letterSpacing: 1 }}>
                {order.trackingNumber}
              </Text>
            </View>
          )}
        </View>

        {/* Progress Timeline */}
        {!isCancelled && (
          <View
            style={{
              backgroundColor: COLORS.SURFACE,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: COLORS.BORDER,
              padding: 20,
            }}
          >
            <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 3, marginBottom: 16 }}>
              MISSION STATUS
            </Text>
            {TIMELINE.map((status, i) => {
              const isCompleted = i <= currentStepIndex;
              const isCurrent = i === currentStepIndex;
              return (
                <View key={status} style={{ flexDirection: 'row', gap: 14, marginBottom: i < TIMELINE.length - 1 ? 4 : 0 }}>
                  <View style={{ alignItems: 'center', width: 24 }}>
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: isCompleted ? COLORS.GOLD : COLORS.BORDER,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: isCurrent ? 2 : 0,
                        borderColor: COLORS.GOLD_LIGHT,
                      }}
                    >
                      {isCompleted && (
                        <Text style={{ color: COLORS.BLACK, fontSize: 12, fontWeight: '900' }}>
                          {i < currentStepIndex ? '✓' : '•'}
                        </Text>
                      )}
                    </View>
                    {i < TIMELINE.length - 1 && (
                      <View
                        style={{
                          width: 2,
                          flex: 1,
                          minHeight: 24,
                          backgroundColor: i < currentStepIndex ? COLORS.GOLD : COLORS.BORDER,
                          marginVertical: 2,
                        }}
                      />
                    )}
                  </View>
                  <View style={{ paddingBottom: i < TIMELINE.length - 1 ? 20 : 0 }}>
                    <Text
                      style={{
                        color: isCompleted ? COLORS.TEXT : COLORS.TEXT_MUTED,
                        fontSize: 13,
                        fontWeight: isCurrent ? '800' : '500',
                        letterSpacing: 1,
                      }}
                    >
                      {STATUS_LABELS[status]}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Items */}
        <View
          style={{
            backgroundColor: COLORS.SURFACE,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: COLORS.BORDER,
            padding: 16,
            gap: 12,
          }}
        >
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 3 }}>ITEMS</Text>
          {order.items.map((item, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 52, height: 52, borderRadius: 4 }}
                  contentFit="cover"
                />
              ) : (
                <View style={{ width: 52, height: 52, borderRadius: 4, backgroundColor: COLORS.BORDER }} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '600' }} numberOfLines={2}>
                  {item.title || 'Product'}
                </Text>
                <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12 }}>Qty: {item.quantity}</Text>
              </View>
              <Text style={{ color: COLORS.GOLD, fontSize: 14, fontWeight: '700' }}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: COLORS.BORDER }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: COLORS.TEXT, fontSize: 16, fontWeight: '800' }}>TOTAL</Text>
            <Text style={{ color: COLORS.GOLD, fontSize: 20, fontWeight: '900' }}>
              ${order.total.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Shipping Info */}
        <View
          style={{
            backgroundColor: COLORS.SURFACE,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: COLORS.BORDER,
            padding: 16,
            gap: 6,
          }}
        >
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 3, marginBottom: 4 }}>
            DELIVERY ADDRESS
          </Text>
          <Text style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '600' }}>
            {order.shippingAddress.fullName}
          </Text>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>{order.shippingAddress.address}</Text>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
          </Text>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>{order.shippingAddress.phone}</Text>
        </View>

        {/* Cancel Button */}
        {canCancel && (
          <BazButton
            onPress={() => cancelOrder(order._id)}
            label="CANCEL ORDER"
            variant="danger"
            size="lg"
            loading={isCancelling}
            fullWidth
          />
        )}
      </ScrollView>
    </View>
  );
}
