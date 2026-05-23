import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface BazButtonProps {
  onPress: () => void;
  label: string;
  variant?: 'gold' | 'green' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

const VARIANTS = {
  gold: {
    bg: '#C9A84C',
    text: '#0a0a0a',
    border: 'transparent',
  },
  green: {
    bg: '#39FF14',
    text: '#0a0a0a',
    border: 'transparent',
  },
  outline: {
    bg: 'transparent',
    text: '#C9A84C',
    border: '#C9A84C',
  },
  ghost: {
    bg: 'transparent',
    text: '#E8E8E8',
    border: 'transparent',
  },
  danger: {
    bg: '#C0392B',
    text: '#E8E8E8',
    border: 'transparent',
  },
};

const SIZES = {
  sm: { paddingH: 12, paddingV: 8, fontSize: 12 },
  md: { paddingH: 20, paddingV: 14, fontSize: 14 },
  lg: { paddingH: 28, paddingV: 18, fontSize: 16 },
};

export const BazButton: React.FC<BazButtonProps> = ({
  onPress,
  label,
  variant = 'gold',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = false,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const v = VARIANTS[variant];
  const s = SIZES[size];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 400 });
    opacity.value = withTiming(0.85, { duration: 80 });
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 350 });
    opacity.value = withTiming(1, { duration: 100 });
  }, []);

  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }, [disabled, loading, onPress]);

  return (
    <AnimatedTouchable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={1}
      style={[
        animatedStyle,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderRadius: 4,
          paddingHorizontal: s.paddingH,
          paddingVertical: s.paddingV,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <>
          {icon && <View>{icon}</View>}
          <Text
            style={[
              {
                color: v.text,
                fontSize: s.fontSize,
                fontWeight: '700',
                letterSpacing: 1.5,
                textTransform: 'uppercase',
              },
              textStyle,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </AnimatedTouchable>
  );
};
