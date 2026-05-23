import React, { useState, useCallback } from 'react';
import { View, Text, TextInput } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDebounce } from 'use-debounce';
import { ProductCard } from '@/components/cards/ProductCard';
import { useSearchProducts } from '@/hooks/useProducts';
import { COLORS, APP } from '@/constants';
import { Product } from '@/utils/types';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, APP.SEARCH_DEBOUNCE_MS);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useSearchProducts(debouncedQuery);

  const products: Product[] = data?.pages.flatMap((p) => p.data) || [];

  const renderProduct = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <ProductCard product={item} index={index} />
    ),
    []
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      {/* Search Bar */}
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
          backgroundColor: COLORS.GRAPHITE,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.BORDER,
        }}
      >
        <Text style={{ color: COLORS.GOLD, fontSize: 11, letterSpacing: 4, marginBottom: 10 }}>
          INTEL SEARCH
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: COLORS.SURFACE,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: COLORS.BORDER,
            paddingHorizontal: 14,
            gap: 10,
          }}
        >
          <Text style={{ fontSize: 16 }}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="SEARCH PRODUCTS..."
            placeholderTextColor={COLORS.TEXT_MUTED}
            style={{
              flex: 1,
              color: COLORS.TEXT,
              fontSize: 15,
              paddingVertical: 14,
              letterSpacing: 1,
            }}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Text
              onPress={() => setQuery('')}
              style={{ color: COLORS.TEXT_MUTED, fontSize: 20, lineHeight: 24 }}
            >
              ×
            </Text>
          )}
        </View>
      </View>

      {/* Results */}
      {debouncedQuery.length < 2 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Text style={{ fontSize: 40 }}>🔍</Text>
          <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13, letterSpacing: 2 }}>
            ENTER 2+ CHARACTERS TO SEARCH
          </Text>
        </View>
      ) : isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 3 }}>
            SCANNING INVENTORY...
          </Text>
        </View>
      ) : (
        <FlashList
          data={products}
          numColumns={2}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          estimatedItemSize={280}
          contentContainerStyle={{ paddingHorizontal: 8, paddingTop: 12, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          columnWrapperStyle={{ gap: 8 }}
          onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={
            <Text
              style={{
                color: COLORS.TEXT_MUTED,
                fontSize: 11,
                letterSpacing: 2,
                marginBottom: 12,
                paddingHorizontal: 8,
              }}
            >
              {products.length} RESULTS FOR "{debouncedQuery.toUpperCase()}"
            </Text>
          }
          ListEmptyComponent={
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 14, letterSpacing: 2 }}>
                NO RESULTS FOUND
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
