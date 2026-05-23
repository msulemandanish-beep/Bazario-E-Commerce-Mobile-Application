import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants';
import { Product } from '@/utils/types';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const toggle = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product._id));

  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const wishScale = useSharedValue(1);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const wishStyle = useAnimatedStyle(() => ({
    transform: [{ scale: wishScale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.97, { damping: 15 });
    translateY.value = withSpring(-2, { damping: 10 });
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 12 });
    translateY.value = withSpring(0, { damping: 12 });
  }, []);

  const handlePress = useCallback(() => {
    router.push(`/user/product/${product._id}`);
  }, [product._id]);

  const handleAddToCart = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addItem(product, 1);
  }, [product]);

  const handleWishlist = useCallback(() => {
    wishScale.value = withSpring(1.4, { damping: 8 }, () => {
      wishScale.value = withSpring(1, { damping: 10 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggle(product._id);
  }, [product._id]);

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  return (
    <Animated.View style={[cardStyle, { width: CARD_WIDTH }]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={{
          backgroundColor: COLORS.SURFACE,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: COLORS.BORDER,
          overflow: 'hidden',
        }}
      >
        {/* Image */}
        <View style={{ position: 'relative' }}>
          <Image
            source={{ uri: product.images[0] || 'https://via.placeholder.com/200' }}
            style={{ width: '100%', height: CARD_WIDTH }}
            contentFit="cover"
            transition={300}
          />

          {/* Discount Badge */}
          {discount && (
            <View
              style={{
                position: 'absolute',
                top: 8,
                left: 8,
                backgroundColor: COLORS.RED,
                paddingHorizontal: 6,
                paddingVertical: 3,
                borderRadius: 3,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
                -{discount}%
              </Text>
            </View>
          )}

          {/* Wishlist */}
          <Animated.View
            style={[
              wishStyle,
              { position: 'absolute', top: 8, right: 8 },
            ]}
          >
            <TouchableOpacity
              onPress={handleWishlist}
              style={{
                backgroundColor: 'rgba(10,10,10,0.8)',
                width: 32,
                height: 32,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 16 }}>{isWishlisted ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <View
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  color: COLORS.RED_LIGHT,
                  fontSize: 11,
                  fontWeight: '700',
                  letterSpacing: 1.5,
                }}
              >
                OUT OF STOCK
              </Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={{ padding: 10, gap: 6 }}>
          <Text
            numberOfLines={2}
            style={{
              color: COLORS.TEXT,
              fontSize: 13,
              fontWeight: '600',
              lineHeight: 18,
            }}
          >
            {product.title}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ color: COLORS.GOLD, fontSize: 15, fontWeight: '700' }}>
              ${product.price.toFixed(2)}
            </Text>
            {product.comparePrice && (
              <Text
                style={{
                  color: COLORS.TEXT_MUTED,
                  fontSize: 11,
                  textDecorationLine: 'line-through',
                }}
              >
                ${product.comparePrice.toFixed(2)}
              </Text>
            )}
          </View>

          {/* Rating */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 11, color: COLORS.GOLD }}>★</Text>
            <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11 }}>
              {product.rating.toFixed(1)} ({product.reviewCount})
            </Text>
          </View>

          {/* Add to cart */}
          <TouchableOpacity
            onPress={handleAddToCart}
            disabled={product.stock === 0}
            style={{
              backgroundColor: product.stock === 0 ? COLORS.BORDER : COLORS.GOLD,
              paddingVertical: 8,
              borderRadius: 4,
              alignItems: 'center',
              marginTop: 4,
            }}
          >
            <Text
              style={{
                color: product.stock === 0 ? COLORS.TEXT_MUTED : COLORS.BLACK,
                fontSize: 11,
                fontWeight: '700',
                letterSpacing: 1,
              }}
            >
              {product.stock === 0 ? 'UNAVAILABLE' : 'ADD TO CART'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};
