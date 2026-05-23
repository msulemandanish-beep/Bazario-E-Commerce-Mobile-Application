import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BazButton } from '@/components/ui/BazButton';
import { BazInput } from '@/components/ui/BazInput';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { COLORS } from '@/constants';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const passRef = useRef<TextInput>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email format';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authService.login({ email: email.trim(), password });
      setAuth(res.data.user, res.data.token);
      router.replace('/user/home');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Check your credentials.';
      Alert.alert('ACCESS DENIED', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#0a0a0a', '#141414', '#0a0a0a']}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 40,
            paddingHorizontal: 28,
            justifyContent: 'center',
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <Animated.View entering={ZoomIn.duration(600)} style={{ alignItems: 'center', marginBottom: 48 }}>
            <View
              style={{
                borderWidth: 2,
                borderColor: COLORS.GOLD,
                paddingHorizontal: 20,
                paddingVertical: 12,
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  color: COLORS.GOLD,
                  fontSize: 36,
                  fontWeight: '900',
                  letterSpacing: 10,
                }}
              >
                BAZARIO
              </Text>
            </View>
            <Text
              style={{
                color: COLORS.TEXT_DIM,
                fontSize: 11,
                letterSpacing: 4,
                textTransform: 'uppercase',
              }}
            >
              DOMINATE THE MARKET
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={{ gap: 20 }}>
            <View>
              <Text
                style={{
                  color: COLORS.TEXT,
                  fontSize: 22,
                  fontWeight: '800',
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                SIGN IN
              </Text>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 13 }}>
                Access your war chest
              </Text>
            </View>

            <BazInput
              label="EMAIL"
              value={email}
              onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: '' })); }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => passRef.current?.focus()}
              placeholder="commander@bazario.com"
            />

            <BazInput
              ref={passRef}
              label="PASSWORD"
              value={password}
              onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: '' })); }}
              error={errors.password}
              secureTextEntry={!showPass}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              placeholder="••••••••"
              rightIcon={
                <Text style={{ color: COLORS.TEXT_DIM, fontSize: 12, letterSpacing: 1 }}>
                  {showPass ? 'HIDE' : 'SHOW'}
                </Text>
              }
              onRightIconPress={() => setShowPass(!showPass)}
            />

            <BazButton
              onPress={handleLogin}
              label="ENTER THE ARENA"
              variant="gold"
              size="lg"
              loading={loading}
              fullWidth
            />

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                marginTop: 8,
              }}
            >
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 13 }}>
                No account?
              </Text>
              <BazButton
                onPress={() => router.push('/auth/register')}
                label="ENLIST NOW"
                variant="ghost"
                size="sm"
                textStyle={{ color: COLORS.GOLD }}
              />
            </View>
          </Animated.View>

          {/* Decorative line */}
          <Animated.View
            entering={FadeInUp.delay(400).duration(600)}
            style={{
              marginTop: 60,
              alignItems: 'center',
              gap: 8,
            }}
          >
            <View
              style={{
                width: 40,
                height: 1,
                backgroundColor: COLORS.GOLD_DIM,
              }}
            />
            <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 10, letterSpacing: 2 }}>
              BAZARIO © {new Date().getFullYear()}
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
