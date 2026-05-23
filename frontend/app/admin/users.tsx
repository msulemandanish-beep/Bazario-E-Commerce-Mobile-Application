import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BazHeader } from '@/components/layout/BazHeader';
import api from '@/services/api';
import { COLORS, QUERY_KEYS } from '@/constants';
import { User } from '@/utils/types';

export default function AdminUsersScreen() {
  const queryClient = useQueryClient();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } =
    useInfiniteQuery({
      queryKey: [QUERY_KEYS.ADMIN_USERS],
      queryFn: async ({ pageParam = 1 }) => {
        const res = await api.get(`/admin/users?page=${pageParam}&limit=20`);
        return res.data;
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage: any) => {
        const { page, pages } = lastPage.pagination;
        return page < pages ? page + 1 : undefined;
      },
    });

  const users: User[] = data?.pages.flatMap((p: any) => p.data) || [];

  const { mutate: toggleActive } = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.put(`/admin/users/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ADMIN_USERS] }),
  });

  const handleToggle = (user: User) => {
    const action = user.isActive ? 'deactivate' : 'activate';
    Alert.alert(
      `${action.toUpperCase()} USER`,
      `${action.charAt(0).toUpperCase() + action.slice(1)} ${user.name}?`,
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'CONFIRM',
          onPress: () => toggleActive({ id: user._id, isActive: !user.isActive }),
        },
      ]
    );
  };

  const renderUser = useCallback(({ item }: { item: User }) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.SURFACE,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: item.isActive ? COLORS.BORDER : COLORS.RED + '44',
        padding: 14,
        marginHorizontal: 16,
        marginVertical: 4,
        gap: 12,
      }}
    >
      {/* Avatar */}
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: item.role === 'admin' ? COLORS.GOLD_DIM : COLORS.SURFACE,
          borderWidth: 2,
          borderColor: item.role === 'admin' ? COLORS.GOLD : COLORS.BORDER,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 20 }}>
          {item.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '600' }}>{item.name}</Text>
        <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 12 }}>{item.email}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View
            style={{
              backgroundColor: item.role === 'admin' ? COLORS.GOLD + '22' : COLORS.BORDER,
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 3,
            }}
          >
            <Text
              style={{
                color: item.role === 'admin' ? COLORS.GOLD : COLORS.TEXT_MUTED,
                fontSize: 9,
                fontWeight: '700',
                letterSpacing: 1,
              }}
            >
              {item.role.toUpperCase()}
            </Text>
          </View>
          {!item.isActive && (
            <View style={{ backgroundColor: COLORS.RED + '22', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 3 }}>
              <Text style={{ color: COLORS.RED_LIGHT, fontSize: 9, fontWeight: '700' }}>INACTIVE</Text>
            </View>
          )}
        </View>
      </View>

      {item.role !== 'admin' && (
        <TouchableOpacity
          onPress={() => handleToggle(item)}
          style={{
            backgroundColor: item.isActive ? COLORS.RED + '22' : COLORS.GREEN + '22',
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 4,
          }}
        >
          <Text
            style={{
              color: item.isActive ? COLORS.RED_LIGHT : COLORS.GREEN,
              fontSize: 10,
              fontWeight: '700',
              letterSpacing: 1,
            }}
          >
            {item.isActive ? 'BAN' : 'RESTORE'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  ), []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="USERS" showBack />

      <FlashList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item._id}
        estimatedItemSize={88}
        contentContainerStyle={{ paddingVertical: 12 }}
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.GOLD} />
        }
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11, letterSpacing: 2 }}>
              {users.length} USERS
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 14 }}>NO USERS FOUND</Text>
          </View>
        }
      />
    </View>
  );
}
