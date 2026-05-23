import React from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BazButton } from '@/components/ui/BazButton';
import { useAuthStore } from '@/store/authStore';
import { COLORS } from '@/constants';

interface MenuItem {
  label: string;
  emoji: string;
  route?: string;
  action?: () => void;
  danger?: boolean;
  adminOnly?: boolean;
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('STAND DOWN', 'Sign out of Bazario?', [
      { text: 'CANCEL', style: 'cancel' },
      { text: 'SIGN OUT', style: 'destructive', onPress: logout },
    ]);
  };

  const menuItems: MenuItem[] = [
    { label: 'MY ORDERS', emoji: '📦', route: '/user/orders' },
    { label: 'WISHLIST', emoji: '❤️', route: '/user/wishlist' },
    { label: 'EDIT PROFILE', emoji: '⚔️', route: '/user/edit-profile' },
    { label: 'CHANGE PASSWORD', emoji: '🔐', route: '/user/change-password' },
    ...(user?.role === 'admin'
      ? [{ label: 'ADMIN PANEL', emoji: '🎖️', route: '/admin/dashboard', adminOnly: true }]
      : []),
    { label: 'SIGN OUT', emoji: '🚪', action: handleLogout, danger: true },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 24,
          paddingBottom: 24,
          backgroundColor: COLORS.GRAPHITE,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.BORDER,
        }}
      >
        <Text
          style={{
            color: COLORS.GOLD,
            fontSize: 11,
            letterSpacing: 4,
            marginBottom: 16,
          }}
        >
          PROFILE
        </Text>

        {/* Avatar Area */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: COLORS.GOLD_DIM,
              borderWidth: 2,
              borderColor: COLORS.GOLD,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 28 }}>
              {user?.name?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>

          <View>
            <Text
              style={{
                color: COLORS.TEXT,
                fontSize: 20,
                fontWeight: '800',
                letterSpacing: 1,
              }}
            >
              {user?.name?.toUpperCase() || 'UNKNOWN'}
            </Text>
            <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13, marginTop: 2 }}>
              {user?.email}
            </Text>
            {user?.role === 'admin' && (
              <View
                style={{
                  marginTop: 4,
                  backgroundColor: COLORS.GOLD,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 3,
                  alignSelf: 'flex-start',
                }}
              >
                <Text style={{ color: COLORS.BLACK, fontSize: 9, fontWeight: '900', letterSpacing: 2 }}>
                  COMMANDER
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map((item, index) => (
          <Animated.View key={item.label} entering={FadeInDown.delay(index * 60).duration(300)}>
            <TouchableOpacity
              onPress={item.action || (() => item.route && router.push(item.route as any))}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.SURFACE,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: item.adminOnly ? COLORS.GOLD_DIM : COLORS.BORDER,
                padding: 16,
                gap: 14,
              }}
            >
              <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
              <Text
                style={{
                  flex: 1,
                  color: item.danger ? COLORS.RED_LIGHT : item.adminOnly ? COLORS.GOLD : COLORS.TEXT,
                  fontSize: 13,
                  fontWeight: '700',
                  letterSpacing: 1.5,
                }}
              >
                {item.label}
              </Text>
              {!item.danger && (
                <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 16 }}>›</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}
