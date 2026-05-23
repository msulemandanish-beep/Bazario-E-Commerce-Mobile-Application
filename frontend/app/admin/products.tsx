import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { BazHeader } from '@/components/layout/BazHeader';
import { BazButton } from '@/components/ui/BazButton';
import api from '@/services/api';
import { COLORS, QUERY_KEYS } from '@/constants';
import { Product } from '@/utils/types';

export default function AdminProductsScreen() {
  const queryClient = useQueryClient();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching, isLoading } =
    useInfiniteQuery({
      queryKey: [QUERY_KEYS.ADMIN_PRODUCTS],
      queryFn: async ({ pageParam = 1 }) => {
        const res = await api.get(`/admin/products?page=${pageParam}&limit=20`);
        return res.data;
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage: any) => {
        const { page, pages } = lastPage.pagination;
        return page < pages ? page + 1 : undefined;
      },
    });

  const products: Product[] = data?.pages.flatMap((p: any) => p.data) || [];

  const { mutate: deleteProduct } = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/products/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] }),
    onError: () => Alert.alert('ERROR', 'Failed to delete product'),
  });

  const { mutate: toggleFeatured } = useMutation({
    mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      api.put(`/admin/products/${id}`, { isFeatured }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_PRODUCTS] }),
  });

  const handleDelete = (product: Product) => {
    Alert.alert('DELETE PRODUCT', `Remove "${product.title}"?`, [
      { text: 'CANCEL', style: 'cancel' },
      { text: 'DELETE', style: 'destructive', onPress: () => deleteProduct(product._id) },
    ]);
  };

  const renderProduct = useCallback(({ item }: { item: Product }) => (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: COLORS.SURFACE,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: item.isActive ? COLORS.BORDER : COLORS.RED + '44',
        padding: 12,
        marginHorizontal: 16,
        marginVertical: 4,
        gap: 12,
        alignItems: 'center',
      }}
    >
      <Image
        source={{ uri: item.images[0] || 'https://via.placeholder.com/60' }}
        style={{ width: 60, height: 60, borderRadius: 6 }}
        contentFit="cover"
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text numberOfLines={1} style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '600' }}>
          {item.title}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Text style={{ color: COLORS.GOLD, fontSize: 13, fontWeight: '700' }}>
            ${item.price.toFixed(2)}
          </Text>
          <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12 }}>
            Stock: {item.stock}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {item.isFeatured && (
            <View style={{ backgroundColor: COLORS.GOLD_DIM, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 3 }}>
              <Text style={{ color: COLORS.GOLD, fontSize: 9, fontWeight: '700' }}>FEATURED</Text>
            </View>
          )}
          {!item.isActive && (
            <View style={{ backgroundColor: COLORS.RED + '33', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 3 }}>
              <Text style={{ color: COLORS.RED_LIGHT, fontSize: 9, fontWeight: '700' }}>INACTIVE</Text>
            </View>
          )}
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <TouchableOpacity
          onPress={() => toggleFeatured({ id: item._id, isFeatured: !item.isFeatured })}
          style={{
            backgroundColor: item.isFeatured ? COLORS.GOLD_DIM : COLORS.BORDER,
            paddingHorizontal: 8,
            paddingVertical: 5,
            borderRadius: 4,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: item.isFeatured ? COLORS.GOLD : COLORS.TEXT_MUTED, fontSize: 10, fontWeight: '700' }}>
            {item.isFeatured ? '⭐' : '☆'} FEAT
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={{
            backgroundColor: COLORS.RED + '22',
            paddingHorizontal: 8,
            paddingVertical: 5,
            borderRadius: 4,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: COLORS.RED_LIGHT, fontSize: 10, fontWeight: '700' }}>DEL</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="PRODUCTS" showBack />

      <FlashList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item._id}
        estimatedItemSize={96}
        contentContainerStyle={{ paddingVertical: 12 }}
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.GOLD} />
        }
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 2 }}>
              {products.length} PRODUCTS
            </Text>
          </View>
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 14 }}>NO PRODUCTS FOUND</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}
