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
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BazButton } from '@/components/ui/BazButton';
import { BazInput } from '@/components/ui/BazInput';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { COLORS } from '@/constants';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const emailRef = useRef<TextInput>(null);
  const passRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name || name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password || password.length < 6) e.password = 'Min 6 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authService.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setAuth(res.data.user, res.data.token);
      router.replace('/user/home');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Try again.';
      Alert.alert('ENLISTMENT FAILED', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0a0a0a', '#141414', '#0a0a0a']} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 40,
            paddingHorizontal: 28,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(400)}>
            <BazButton
              onPress={() => router.back()}
              label="← BACK"
              variant="ghost"
              size="sm"
              style={{ marginBottom: 32 }}
            />

            <View style={{ marginBottom: 32 }}>
              <Text
                style={{
                  color: COLORS.TEXT,
                  fontSize: 26,
                  fontWeight: '900',
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                ENLIST
              </Text>
              <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 13 }}>
                Join the Bazario marketplace
              </Text>
            </View>

            <View style={{ gap: 18 }}>
              <BazInput
                label="FULL NAME"
                value={name}
                onChangeText={(t) => { setName(t); setErrors((e) => ({ ...e, name: '' })); }}
                error={errors.name}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                placeholder="Your name, soldier"
                autoCapitalize="words"
              />

              <BazInput
                ref={emailRef}
                label="EMAIL"
                value={email}
                onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: '' })); }}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="next"
                onSubmitEditing={() => passRef.current?.focus()}
                placeholder="your@email.com"
              />

              <BazInput
                ref={passRef}
                label="PASSWORD"
                value={password}
                onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: '' })); }}
                error={errors.password}
                secureTextEntry={!showPass}
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
                placeholder="Min 6 characters"
                hint="Use a strong password"
                rightIcon={
                  <Text style={{ color: COLORS.TEXT_DIM, fontSize: 12, letterSpacing: 1 }}>
                    {showPass ? 'HIDE' : 'SHOW'}
                  </Text>
                }
                onRightIconPress={() => setShowPass(!showPass)}
              />

              <BazInput
                ref={confirmRef}
                label="CONFIRM PASSWORD"
                value={confirmPassword}
                onChangeText={(t) => { setConfirmPassword(t); setErrors((e) => ({ ...e, confirmPassword: '' })); }}
                error={errors.confirmPassword}
                secureTextEntry={!showPass}
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                placeholder="Repeat password"
              />

              <BazButton
                onPress={handleRegister}
                label="JOIN BAZARIO"
                variant="gold"
                size="lg"
                loading={loading}
                fullWidth
                style={{ marginTop: 8 }}
              />

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Text style={{ color: COLORS.TEXT_MUTED, fontSize: 13 }}>
                  Already enlisted?
                </Text>
                <BazButton
                  onPress={() => router.push('/auth/login')}
                  label="SIGN IN"
                  variant="ghost"
                  size="sm"
                  textStyle={{ color: COLORS.GOLD }}
                />
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
