import React, { useCallback, useMemo } from 'react';
import { View, Text, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BazHeader } from '@/components/layout/BazHeader';
import { ProductCard } from '@/components/cards/ProductCard';
import { useProducts, useFeaturedProducts } from '@/hooks/useProducts';
import { useAuthStore } from '@/store/authStore';
import { COLORS } from '@/constants';
import { Product } from '@/utils/types';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'electronics', name: 'TECH', emoji: '⚡' },
  { id: 'clothing', name: 'GEAR', emoji: '🥋' },
  { id: 'weapons', name: 'TOOLS', emoji: '🔧' },
  { id: 'food', name: 'FUEL', emoji: '💊' },
  { id: 'books', name: 'INTEL', emoji: '📕' },
  { id: 'sports', name: 'COMBAT', emoji: '🏋️' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [selectedCategory, setSelectedCategory] = React.useState<string | undefined>();

  const {
    data: productsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
    isLoading,
  } = useProducts({ category: selectedCategory });

  const { data: featuredData } = useFeaturedProducts();

  const allProducts = useMemo(
    () => productsData?.pages.flatMap((p) => p.data) || [],
    [productsData]
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage]);

  const renderProduct = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <ProductCard product={item} index={index} />
    ),
    []
  );

  const ListHeader = (
    <View>
      {/* Hero Banner */}
      <LinearGradient
        colors={['#1a1200', '#0a0a0a']}
        style={{
          padding: 24,
          paddingTop: 20,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.BORDER,
        }}
      >
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 3 }}>
            WELCOME BACK, {user?.name?.toUpperCase() || 'SOLDIER'}
          </Text>
          <Text
            style={{
              color: COLORS.GOLD,
              fontSize: 28,
              fontWeight: '900',
              letterSpacing: 2,
              marginTop: 4,
            }}
          >
            DOMINATE{'\n'}THE MARKET
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginTop: 12,
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: COLORS.GREEN,
              }}
            />
            <Text style={{ color: COLORS.GREEN, fontSize: 11, letterSpacing: 2 }}>
              MARKET LIVE
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Categories */}
      <View style={{ paddingTop: 20, paddingBottom: 8 }}>
        <Text
          style={{
            color: COLORS.TEXT_DIM,
            fontSize: 11,
            letterSpacing: 3,
            paddingHorizontal: 16,
            marginBottom: 12,
          }}
        >
          SECTORS
        </Text>
        <FlashList
          data={[{ id: undefined, name: 'ALL', emoji: '🎯' }, ...CATEGORIES]}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12 }}
          estimatedItemSize={90}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedCategory(item.id)}
              style={{
                marginHorizontal: 4,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 4,
                borderWidth: 1,
                borderColor:
                  selectedCategory === item.id ? COLORS.GOLD : COLORS.BORDER,
                backgroundColor:
                  selectedCategory === item.id ? 'rgba(201,168,76,0.1)' : COLORS.SURFACE,
                alignItems: 'center',
                gap: 4,
                minWidth: 64,
              }}
            >
              <Text style={{ fontSize: 18 }}>{item.emoji}</Text>
              <Text
                style={{
                  color: selectedCategory === item.id ? COLORS.GOLD : COLORS.TEXT_DIM,
                  fontSize: 10,
                  fontWeight: '700',
                  letterSpacing: 1,
                }}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Section Title */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 16,
          gap: 8,
        }}
      >
        <View style={{ flex: 1, height: 1, backgroundColor: COLORS.BORDER }} />
        <Text
          style={{
            color: COLORS.TEXT_DIM,
            fontSize: 11,
            letterSpacing: 3,
            fontWeight: '700',
          }}
        >
          {selectedCategory ? selectedCategory.toUpperCase() : 'ALL PRODUCTS'}
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: COLORS.BORDER }} />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader showCart />

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: COLORS.GOLD, fontSize: 12, letterSpacing: 3 }}>
            LOADING INVENTORY...
          </Text>
        </View>
      ) : (
        <FlashList
          data={allProducts}
          numColumns={2}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          estimatedItemSize={280}
          contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          columnWrapperStyle={{ gap: 8 }}
          ListHeaderComponent={ListHeader}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={COLORS.GOLD}
              colors={[COLORS.GOLD]}
            />
          }
          ListEmptyComponent={
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 14, letterSpacing: 2 }}>
                NO PRODUCTS FOUND
              </Text>
            </View>
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 2 }}>
                  LOADING MORE...
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}
