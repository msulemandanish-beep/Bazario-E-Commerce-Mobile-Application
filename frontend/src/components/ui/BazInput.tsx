import React, { forwardRef, useState } from 'react';
import {
  TextInput,
  View,
  Text,
  TextInputProps,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '@/constants';

interface BazInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  hint?: string;
}

export const BazInput = forwardRef<TextInput, BazInputProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      onRightIconPress,
      containerStyle,
      hint,
      style,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const borderColor = useSharedValue(COLORS.BORDER);

    const animatedBorder = useAnimatedStyle(() => ({
      borderColor: borderColor.value,
    }));

    const handleFocus = (e: any) => {
      setIsFocused(true);
      borderColor.value = withTiming(error ? COLORS.RED : COLORS.GOLD, { duration: 200 });
      onFocus?.(e);
    };

    const handleBlur = (e: any) => {
      setIsFocused(false);
      borderColor.value = withTiming(error ? COLORS.RED : COLORS.BORDER, { duration: 200 });
      onBlur?.(e);
    };

    return (
      <View style={[{ gap: 6 }, containerStyle]}>
        {label && (
          <Text
            style={{
              color: isFocused ? COLORS.GOLD : COLORS.TEXT_DIM,
              fontSize: 11,
              fontWeight: '600',
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            {label}
          </Text>
        )}

        <Animated.View
          style={[
            animatedBorder,
            {
              borderWidth: 1,
              borderRadius: 4,
              backgroundColor: COLORS.SURFACE,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
              gap: 10,
            },
          ]}
        >
          {leftIcon && <View>{leftIcon}</View>}

          <TextInput
            ref={ref}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholderTextColor={COLORS.TEXT_MUTED}
            style={[
              {
                flex: 1,
                color: COLORS.TEXT,
                fontSize: 15,
                paddingVertical: 14,
              },
              style,
            ]}
            {...rest}
          />

          {rightIcon && (
            <TouchableOpacity onPress={onRightIconPress} activeOpacity={0.7}>
              {rightIcon}
            </TouchableOpacity>
          )}
        </Animated.View>

        {error && (
          <Text
            style={{
              color: COLORS.RED_LIGHT,
              fontSize: 12,
              letterSpacing: 0.3,
            }}
          >
            {error}
          </Text>
        )}

        {hint && !error && (
          <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 11 }}>{hint}</Text>
        )}
      </View>
    );
  }
);

BazInput.displayName = 'BazInput';
