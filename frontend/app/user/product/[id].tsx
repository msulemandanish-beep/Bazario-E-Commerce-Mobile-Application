import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { BazButton } from '@/components/ui/BazButton';
import { useProduct } from '@/hooks/useProducts';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { COLORS } from '@/constants';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data, isLoading } = useProduct(id);
  const product = data?.data;

  const addItem = useCartStore((s) => s.addItem);
  const toggle = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(id));

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addItem(product, quantity);
    Alert.alert('ADDED', `${product.title} added to cart`, [
      { text: 'CONTINUE', style: 'cancel' },
      { text: 'VIEW CART', onPress: () => router.push('/user/cart') },
    ]);
  }, [product, quantity]);

  if (isLoading || !product) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.BLACK, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 3 }}>LOADING...</Text>
      </View>
    );
  }

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      {/* Back button overlay */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          top: insets.top + 12,
          left: 16,
          zIndex: 10,
          backgroundColor: 'rgba(10,10,10,0.8)',
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: COLORS.BORDER,
        }}
      >
        <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 1, fontWeight: '700' }}>
          ← BACK
        </Text>
      </TouchableOpacity>

      {/* Wishlist button overlay */}
      <TouchableOpacity
        onPress={() => toggle(product._id)}
        style={{
          position: 'absolute',
          top: insets.top + 12,
          right: 16,
          zIndex: 10,
          backgroundColor: 'rgba(10,10,10,0.8)',
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: isWishlisted ? COLORS.RED : COLORS.BORDER,
        }}
      >
        <Text style={{ fontSize: 18 }}>{isWishlisted ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View>
          <Image
            source={{ uri: product.images[activeImage] || 'https://via.placeholder.com/400' }}
            style={{ width, height: width }}
            contentFit="cover"
            transition={300}
          />
          {/* Image dots */}
          {product.images.length > 1 && (
            <View
              style={{
                position: 'absolute',
                bottom: 12,
                left: 0,
                right: 0,
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {product.images.map((_, i) => (
                <TouchableOpacity key={i} onPress={() => setActiveImage(i)}>
                  <View
                    style={{
                      width: i === activeImage ? 20 : 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: i === activeImage ? COLORS.GOLD : COLORS.TEXT_MUTED,
                    }}
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <Animated.View entering={FadeInUp.delay(100).duration(400)} style={{ padding: 20, gap: 16 }}>
          {/* Category + Stock */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View
              style={{
                backgroundColor: COLORS.SURFACE,
                borderWidth: 1,
                borderColor: COLORS.BORDER,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 3,
              }}
            >
              <Text style={{ color: COLORS.TEXT_DIM, fontSize: 10, letterSpacing: 2 }}>
                {product.category.toUpperCase()}
              </Text>
            </View>
            <Text
              style={{
                color: product.stock > 10 ? COLORS.GREEN : product.stock > 0 ? COLORS.GOLD : COLORS.RED_LIGHT,
                fontSize: 11,
                fontWeight: '700',
                letterSpacing: 1,
              }}
            >
              {product.stock === 0 ? 'OUT OF STOCK' : product.stock <= 10 ? `ONLY ${product.stock} LEFT` : 'IN STOCK'}
            </Text>
          </View>

          {/* Title */}
          <Text style={{ color: COLORS.TEXT, fontSize: 22, fontWeight: '800', lineHeight: 28 }}>
            {product.title}
          </Text>

          {/* Rating */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Text
                key={star}
                style={{ fontSize: 14, color: star <= Math.round(product.rating) ? COLORS.GOLD : COLORS.TEXT_MUTED }}
              >
                ★
              </Text>
            ))}
            <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </Text>
          </View>

          {/* Price */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
            <Text style={{ color: COLORS.GOLD, fontSize: 30, fontWeight: '900' }}>
              ${product.price.toFixed(2)}
            </Text>
            {product.comparePrice && (
              <>
                <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 18, textDecorationLine: 'line-through', marginBottom: 2 }}>
                  ${product.comparePrice.toFixed(2)}
                </Text>
                <View
                  style={{
                    backgroundColor: COLORS.RED,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 3,
                    marginBottom: 4,
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '900' }}>
                    SAVE {discount}%
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: COLORS.BORDER }} />

          {/* Description */}
          <View style={{ gap: 8 }}>
            <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 3, fontWeight: '700' }}>
              INTEL
            </Text>
            <Text style={{ color: COLORS.TEXT, fontSize: 15, lineHeight: 24 }}>
              {product.description}
            </Text>
          </View>

          {/* Tags */}
          {product.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {product.tags.map((tag) => (
                <View
                  key={tag}
                  style={{
                    backgroundColor: COLORS.SURFACE,
                    borderWidth: 1,
                    borderColor: COLORS.BORDER,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 3,
                  }}
                >
                  <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 10, letterSpacing: 1 }}>
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 80 }} />
        </Animated.View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <Animated.View
        entering={FadeInDown.duration(400)}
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
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}
      >
        {/* Quantity */}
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
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            style={{ padding: 10, paddingHorizontal: 14 }}
          >
            <Text style={{ color: COLORS.TEXT, fontSize: 18, fontWeight: '700' }}>−</Text>
          </TouchableOpacity>
          <Text style={{ color: COLORS.TEXT, fontSize: 16, fontWeight: '700', paddingHorizontal: 12 }}>
            {quantity}
          </Text>
          <TouchableOpacity
            onPress={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            disabled={quantity >= product.stock}
            style={{ padding: 10, paddingHorizontal: 14 }}
          >
            <Text style={{ color: quantity >= product.stock ? COLORS.TEXT_MUTED : COLORS.TEXT, fontSize: 18, fontWeight: '700' }}>
              +
            </Text>
          </TouchableOpacity>
        </View>

        <BazButton
          onPress={handleAddToCart}
          label={product.stock === 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
          variant="gold"
          size="lg"
          disabled={product.stock === 0}
          fullWidth
          style={{ flex: 1 }}
        />
      </Animated.View>
    </View>
  );
}
