import React, { useCallback } from 'react';
import { View, Text } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { BazHeader } from '@/components/layout/BazHeader';
import { ProductCard } from '@/components/cards/ProductCard';
import { useWishlistStore } from '@/store/wishlistStore';
import api from '@/services/api';
import { COLORS, QUERY_KEYS } from '@/constants';
import { Product } from '@/utils/types';

export default function WishlistScreen() {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.WISHLIST],
    queryFn: async () => {
      const res = await api.get('/users/wishlist');
      return res.data;
    },
  });

  const products: Product[] = data?.data || [];

  const renderProduct = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <ProductCard product={item} index={index} />
    ),
    []
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="WISHLIST" showBack />

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 3 }}>LOADING...</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Text style={{ fontSize: 40 }}>🤍</Text>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 14, letterSpacing: 2 }}>
            WISHLIST IS EMPTY
          </Text>
        </View>
      ) : (
        <FlashList
          data={products}
          numColumns={2}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          estimatedItemSize={280}
          contentContainerStyle={{ paddingHorizontal: 8, paddingTop: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          columnWrapperStyle={{ gap: 8 }}
          ListHeaderComponent={
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 2, marginBottom: 12, paddingHorizontal: 8 }}>
              {products.length} SAVED ITEMS
            </Text>
          }
        />
      )}
    </View>
  );
}
