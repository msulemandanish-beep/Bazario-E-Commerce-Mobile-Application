import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS } from '@/constants';
import { useCartStore } from '@/store/cartStore';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showCart?: boolean;
  rightElement?: React.ReactNode;
}

export const BazHeader: React.FC<HeaderProps> = ({
  title,
  showBack = false,
  showCart = false,
  rightElement,
}) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const itemCount = useCartStore((s) => s.itemCount);

  return (
    <View
      style={{
        paddingTop: insets.top + 8,
        paddingBottom: 12,
        paddingHorizontal: 16,
        backgroundColor: COLORS.GRAPHITE,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.BORDER,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* Left */}
      <View style={{ flex: 1 }}>
        {showBack ? (
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ paddingVertical: 4, paddingRight: 12, alignSelf: 'flex-start' }}
          >
            <Text style={{ color: COLORS.GOLD, fontSize: 16 }}>← BACK</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      {/* Center */}
      {title && (
        <Text
          style={{
            color: COLORS.TEXT,
            fontSize: 14,
            fontWeight: '700',
            letterSpacing: 3,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </Text>
      )}

      {/* Logo (no title) */}
      {!title && (
        <Text
          style={{
            color: COLORS.GOLD,
            fontSize: 22,
            fontWeight: '900',
            letterSpacing: 6,
          }}
        >
          BAZARIO
        </Text>
      )}

      {/* Right */}
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        {showCart && (
          <TouchableOpacity
            onPress={() => router.push('/user/cart')}
            style={{ position: 'relative', padding: 4 }}
          >
            <Text style={{ fontSize: 22 }}>🛒</Text>
            {itemCount > 0 && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  backgroundColor: COLORS.GREEN,
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    color: COLORS.BLACK,
                    fontSize: 9,
                    fontWeight: '900',
                  }}
                >
                  {itemCount > 99 ? '99+' : itemCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        {rightElement}
      </View>
    </View>
  );
};
