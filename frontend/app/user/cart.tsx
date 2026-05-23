import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BazHeader } from '@/components/layout/BazHeader';
import { BazButton } from '@/components/ui/BazButton';
import { useCartStore } from '@/store/cartStore';
import { COLORS } from '@/constants';
import { CartItem } from '@/utils/types';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, total, itemCount, removeItem, updateQuantity, clearCart } = useCartStore();

  const handleClear = () => {
    Alert.alert('CLEAR CART', 'Remove all items from your cart?', [
      { text: 'CANCEL', style: 'cancel' },
      { text: 'CLEAR', style: 'destructive', onPress: clearCart },
    ]);
  };

  const renderItem = useCallback(({ item }: { item: CartItem }) => (
    <Animated.View
      entering={FadeInRight.duration(300)}
      exiting={FadeOutLeft.duration(200)}
      style={{
        flexDirection: 'row',
        backgroundColor: COLORS.SURFACE,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.BORDER,
        padding: 12,
        gap: 12,
        marginHorizontal: 16,
        marginVertical: 4,
      }}
    >
      <Image
        source={{ uri: item.product.images[0] }}
        style={{ width: 80, height: 80, borderRadius: 4 }}
        contentFit="cover"
      />

      <View style={{ flex: 1, gap: 6 }}>
        <Text
          numberOfLines={2}
          style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '600' }}
        >
          {item.product.title}
        </Text>

        <Text style={{ color: COLORS.GOLD, fontSize: 16, fontWeight: '700' }}>
          ${(item.product.price * item.quantity).toFixed(2)}
        </Text>

        <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12 }}>
          ${item.product.price.toFixed(2)} each
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {/* Quantity Controls */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: COLORS.BORDER,
              borderRadius: 4,
            }}
          >
            <TouchableOpacity
              onPress={() => updateQuantity(item.product._id, item.quantity - 1)}
              style={{ padding: 8, paddingHorizontal: 12 }}
            >
              <Text style={{ color: COLORS.TEXT, fontSize: 16, fontWeight: '700' }}>−</Text>
            </TouchableOpacity>
            <Text
              style={{
                color: COLORS.TEXT,
                fontSize: 14,
                fontWeight: '700',
                paddingHorizontal: 12,
              }}
            >
              {item.quantity}
            </Text>
            <TouchableOpacity
              onPress={() => updateQuantity(item.product._id, item.quantity + 1)}
              disabled={item.quantity >= item.product.stock}
              style={{ padding: 8, paddingHorizontal: 12 }}
            >
              <Text style={{ color: COLORS.TEXT, fontSize: 16, fontWeight: '700' }}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => removeItem(item.product._id)}>
            <Text style={{ color: COLORS.RED_LIGHT, fontSize: 12, letterSpacing: 1 }}>
              REMOVE
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  ), []);

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
        <BazHeader title="CART" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Text style={{ fontSize: 48 }}>🛒</Text>
          <Text
            style={{
              color: COLORS.TEXT_DIM,
              fontSize: 14,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            Your cart is empty
          </Text>
          <BazButton
            onPress={() => router.replace('/user/home')}
            label="START SHOPPING"
            variant="gold"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader
        title="CART"
        showBack
        rightElement={
          <TouchableOpacity onPress={handleClear}>
            <Text style={{ color: COLORS.RED_LIGHT, fontSize: 11, letterSpacing: 1 }}>
              CLEAR
            </Text>
          </TouchableOpacity>
        }
      />

      <FlashList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.product._id}
        estimatedItemSize={116}
        contentContainerStyle={{ paddingVertical: 12 }}
        ListFooterComponent={<View style={{ height: 120 }} />}
      />

      {/* Checkout Bar */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: COLORS.GRAPHITE,
          borderTopWidth: 1,
          borderTopColor: COLORS.BORDER,
          padding: 16,
          paddingBottom: insets.bottom + 16,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 12, letterSpacing: 2 }}>
            {itemCount} ITEMS
          </Text>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11 }}>TOTAL</Text>
            <Text style={{ color: COLORS.GOLD, fontSize: 24, fontWeight: '900' }}>
              ${total.toFixed(2)}
            </Text>
          </View>
        </View>

        <BazButton
          onPress={() => router.push('/user/checkout')}
          label="PROCEED TO CHECKOUT"
          variant="gold"
          size="lg"
          fullWidth
        />
      </View>
    </View>
  );
}
