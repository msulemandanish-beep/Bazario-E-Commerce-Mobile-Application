import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { BazHeader } from '@/components/layout/BazHeader';
import { BazInput } from '@/components/ui/BazInput';
import { BazButton } from '@/components/ui/BazButton';
import { useCartStore } from '@/store/cartStore';
import { useCreateOrder } from '@/hooks/useOrders';
import { COLORS } from '@/constants';
import { ShippingAddress } from '@/utils/types';

type Step = 'address' | 'payment' | 'review';

const STEPS: Step[] = ['address', 'payment', 'review'];
const STEP_LABELS = { address: 'ADDRESS', payment: 'PAYMENT', review: 'REVIEW' };

const PAYMENT_METHODS = [
  { id: 'cod', label: 'CASH ON DELIVERY', emoji: '💵' },
  { id: 'card', label: 'CREDIT / DEBIT CARD', emoji: '💳' },
  { id: 'wallet', label: 'DIGITAL WALLET', emoji: '📱' },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, total, itemCount } = useCartStore();
  const { mutateAsync: createOrder, isPending } = useCreateOrder();

  const [step, setStep] = useState<Step>('address');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card' | 'wallet'>('cod');
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'PK',
    phone: '',
  });
  const [errors, setErrors] = useState<Partial<ShippingAddress>>({});

  const validateAddress = () => {
    const e: Partial<ShippingAddress> = {};
    if (!address.fullName) e.fullName = 'Required';
    if (!address.address) e.address = 'Required';
    if (!address.city) e.city = 'Required';
    if (!address.state) e.state = 'Required';
    if (!address.zipCode) e.zipCode = 'Required';
    if (!address.phone) e.phone = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 'address') {
      if (!validateAddress()) return;
      setStep('payment');
    } else if (step === 'payment') {
      setStep('review');
    }
  };

  const handlePlaceOrder = async () => {
    try {
      const order = await createOrder({
        items: items.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod,
      });
      router.replace(`/user/order/${order.data._id}`);
    } catch (err: any) {
      Alert.alert(
        'ORDER FAILED',
        err.response?.data?.message || 'Something went wrong. Try again.'
      );
    }
  };

  const stepIndex = STEPS.indexOf(step);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.BLACK }}>
      <BazHeader title="CHECKOUT" showBack />

      {/* Step Indicator */}
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 24,
          paddingVertical: 16,
          gap: 8,
          alignItems: 'center',
          backgroundColor: COLORS.GRAPHITE,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.BORDER,
        }}
      >
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: i <= stepIndex ? COLORS.GOLD : COLORS.BORDER,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    color: i <= stepIndex ? COLORS.BLACK : COLORS.TEXT_MUTED,
                    fontSize: 12,
                    fontWeight: '900',
                  }}
                >
                  {i < stepIndex ? '✓' : i + 1}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 9,
                  letterSpacing: 1,
                  color: i <= stepIndex ? COLORS.GOLD : COLORS.TEXT_MUTED,
                  fontWeight: '700',
                }}
              >
                {STEP_LABELS[s]}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: i < stepIndex ? COLORS.GOLD : COLORS.BORDER,
                  marginBottom: 18,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── STEP 1: ADDRESS ── */}
          {step === 'address' && (
            <Animated.View entering={FadeInRight.duration(300)} style={{ gap: 16 }}>
              <Text style={{ color: COLORS.TEXT, fontSize: 18, fontWeight: '800', letterSpacing: 2 }}>
                SHIPPING ADDRESS
              </Text>
              <BazInput
                label="FULL NAME"
                value={address.fullName}
                onChangeText={(t) => setAddress((a) => ({ ...a, fullName: t }))}
                error={errors.fullName}
                autoCapitalize="words"
                placeholder="Your full name"
              />
              <BazInput
                label="STREET ADDRESS"
                value={address.address}
                onChangeText={(t) => setAddress((a) => ({ ...a, address: t }))}
                error={errors.address}
                placeholder="Street, building, apt..."
              />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <BazInput
                    label="CITY"
                    value={address.city}
                    onChangeText={(t) => setAddress((a) => ({ ...a, city: t }))}
                    error={errors.city}
                    placeholder="City"
                    autoCapitalize="words"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <BazInput
                    label="STATE / PROVINCE"
                    value={address.state}
                    onChangeText={(t) => setAddress((a) => ({ ...a, state: t }))}
                    error={errors.state}
                    placeholder="State"
                    autoCapitalize="words"
                  />
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <BazInput
                    label="ZIP CODE"
                    value={address.zipCode}
                    onChangeText={(t) => setAddress((a) => ({ ...a, zipCode: t }))}
                    error={errors.zipCode}
                    placeholder="12345"
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <BazInput
                    label="COUNTRY"
                    value={address.country}
                    onChangeText={(t) => setAddress((a) => ({ ...a, country: t }))}
                    placeholder="PK"
                    autoCapitalize="characters"
                  />
                </View>
              </View>
              <BazInput
                label="PHONE NUMBER"
                value={address.phone}
                onChangeText={(t) => setAddress((a) => ({ ...a, phone: t }))}
                error={errors.phone}
                keyboardType="phone-pad"
                placeholder="+92 300 0000000"
              />
            </Animated.View>
          )}

          {/* ── STEP 2: PAYMENT ── */}
          {step === 'payment' && (
            <Animated.View entering={FadeInRight.duration(300)} style={{ gap: 16 }}>
              <Text style={{ color: COLORS.TEXT, fontSize: 18, fontWeight: '800', letterSpacing: 2 }}>
                PAYMENT METHOD
              </Text>
              {PAYMENT_METHODS.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  onPress={() => setPaymentMethod(method.id as any)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    backgroundColor: COLORS.SURFACE,
                    borderRadius: 8,
                    borderWidth: 2,
                    borderColor: paymentMethod === method.id ? COLORS.GOLD : COLORS.BORDER,
                    padding: 16,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>{method.emoji}</Text>
                  <Text
                    style={{
                      flex: 1,
                      color: paymentMethod === method.id ? COLORS.GOLD : COLORS.TEXT,
                      fontSize: 14,
                      fontWeight: '700',
                      letterSpacing: 1,
                    }}
                  >
                    {method.label}
                  </Text>
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      borderWidth: 2,
                      borderColor: paymentMethod === method.id ? COLORS.GOLD : COLORS.BORDER,
                      backgroundColor: paymentMethod === method.id ? COLORS.GOLD : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {paymentMethod === method.id && (
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.BLACK }} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </Animated.View>
          )}

          {/* ── STEP 3: REVIEW ── */}
          {step === 'review' && (
            <Animated.View entering={FadeInRight.duration(300)} style={{ gap: 20 }}>
              <Text style={{ color: COLORS.TEXT, fontSize: 18, fontWeight: '800', letterSpacing: 2 }}>
                ORDER SUMMARY
              </Text>

              {/* Items */}
              <View
                style={{
                  backgroundColor: COLORS.SURFACE,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: COLORS.BORDER,
                  padding: 16,
                  gap: 12,
                }}
              >
                <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 2, fontWeight: '700' }}>
                  {itemCount} ITEMS
                </Text>
                {items.map((item) => (
                  <View key={item.product._id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: COLORS.TEXT, fontSize: 14, flex: 1 }} numberOfLines={1}>
                      {item.product.title} × {item.quantity}
                    </Text>
                    <Text style={{ color: COLORS.GOLD, fontSize: 14, fontWeight: '700' }}>
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </Text>
                  </View>
                ))}
                <View style={{ height: 1, backgroundColor: COLORS.BORDER }} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: COLORS.TEXT, fontSize: 16, fontWeight: '800' }}>TOTAL</Text>
                  <Text style={{ color: COLORS.GOLD, fontSize: 20, fontWeight: '900' }}>
                    ${total.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Address Summary */}
              <View
                style={{
                  backgroundColor: COLORS.SURFACE,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: COLORS.BORDER,
                  padding: 16,
                  gap: 6,
                }}
              >
                <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 2, fontWeight: '700', marginBottom: 4 }}>
                  SHIPPING TO
                </Text>
                <Text style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '600' }}>{address.fullName}</Text>
                <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>{address.address}</Text>
                <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>
                  {address.city}, {address.state} {address.zipCode}
                </Text>
                <Text style={{ color: COLORS.TEXT_DIM, fontSize: 13 }}>{address.phone}</Text>
              </View>

              {/* Payment Summary */}
              <View
                style={{
                  backgroundColor: COLORS.SURFACE,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: COLORS.BORDER,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Text style={{ fontSize: 22 }}>
                  {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.emoji}
                </Text>
                <View>
                  <Text style={{ color: COLORS.TEXT_DIM, fontSize: 11, letterSpacing: 2 }}>PAYMENT</Text>
                  <Text style={{ color: COLORS.TEXT, fontSize: 14, fontWeight: '700', letterSpacing: 1 }}>
                    {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label}
                  </Text>
                </View>
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom CTA */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: COLORS.GRAPHITE,
          borderTopWidth: 1,
          borderTopColor: COLORS.BORDER,
          padding: 16,
          paddingBottom: insets.bottom + 16,
          flexDirection: 'row',
          gap: 12,
        }}
      >
        {step !== 'address' && (
          <BazButton
            onPress={() => setStep(STEPS[stepIndex - 1])}
            label="BACK"
            variant="outline"
            size="lg"
            style={{ minWidth: 80 }}
          />
        )}
        <BazButton
          onPress={step === 'review' ? handlePlaceOrder : handleNext}
          label={step === 'review' ? 'PLACE ORDER' : 'CONTINUE'}
          variant={step === 'review' ? 'green' : 'gold'}
          size="lg"
          loading={isPending}
          fullWidth
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}
