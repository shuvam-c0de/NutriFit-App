import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function WelcomeScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert(error.message);
    } else {
      router.replace('/(tabs)');
    }
    setLoading(false);
  };

  const handleSignUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: { full_name: 'NutriFit User' }
      }
    });
    if (error) {
      alert(error.message);
    } else {
      alert('Success! Check your email or try signing in.');
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-surface"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View className="flex-1 md:flex-row relative">
          
          {/* Top/Left Section - Image */}
          <View className="w-full md:w-7/12 h-[353px] md:h-full bg-primary relative overflow-hidden">
            <Image 
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCfQptr5ALeMATGqFXHIa2LzsX8_nLFcrWrXit_WNUbdjViwh1Jh3DnjgfTio-moeQH_q4iP5m5yQgIU9MNGJVAgEG0Yub5VHmr3LPii_SLdipchR42wF33j86_ZVt6LmwzBS8f0FVXcDRVZ-MQqxmk_Zrs3jAebCxKx-dIz1seANXkP_PFwsWXFlEww0k6sXaazwimsw3-vVan6ct1vjrd_b3cq95ltQ3NhRpM_1kuovEYMRWz7bswVH2_Z2lT1ucJnr0cgc9oOza6' }}
              className="absolute w-full h-full opacity-80"
            />
            {/* Gradient Overlay approximation using solid color with opacity for RN */}
            <View className="absolute inset-0 flex flex-col justify-end p-8 pb-20 bg-primary/60">
              <Text className="font-headline font-bold text-primary-fixed tracking-[2px] text-xs uppercase mb-4">
                Personalized Nutrition
              </Text>
              <Text className="font-headline text-4xl font-extrabold text-white leading-tight tracking-tighter mb-2">
                Curate your{'\n'}
                <Text className="italic font-light">vitality</Text>
              </Text>
              <Text className="font-body text-lg text-primary-fixed-dim font-medium">
                An editorial approach to mindful eating and high-performance wellness.
              </Text>
            </View>
          </View>

          {/* Bottom/Right Section - Auth Form */}
          <View className="w-full md:w-5/12 flex-1 px-6 py-12 bg-surface -mt-12 md:mt-0 rounded-t-[40px] md:rounded-none z-10">
            <View className="max-w-md w-full mx-auto space-y-10">
              
              {/* Brand Anchor */}
              <View className="flex-row items-center space-x-2 mb-2">
                <View className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                  <Text className="text-white font-bold text-lg">🌿</Text>
                </View>
                <Text className="font-headline text-xl font-extrabold text-primary tracking-tighter ml-2">
                  Vitality Curator
                </Text>
              </View>

              <View className="mb-8 mt-6">
                <Text className="font-headline text-3xl font-bold text-on-surface tracking-tight mb-2">
                  Welcome back
                </Text>
                <Text className="text-on-surface-variant font-medium">
                  Continue your journey to optimal health.
                </Text>
              </View>

              {/* Form */}
              <View className="space-y-6">
                <View className="mb-4">
                  <Text className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1 mb-1">
                    Email Address
                  </Text>
                  <TextInput
                    className="w-full bg-surface-container-low rounded-lg py-4 px-5 text-on-surface"
                    placeholder="name@example.com"
                    placeholderTextColor="#bccabf"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                <View className="mb-6">
                  <View className="flex-row justify-between items-center px-1 mb-1">
                    <Text className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                      Password
                    </Text>
                    <TouchableOpacity>
                      <Text className="text-xs font-bold text-primary">Forgot?</Text>
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    className="w-full bg-surface-container-low rounded-lg py-4 px-5 text-on-surface"
                    placeholder="••••••••"
                    placeholderTextColor="#bccabf"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>

                <TouchableOpacity 
                  onPress={handleSignIn}
                  disabled={loading}
                  className="w-full bg-primary py-4 rounded-full shadow-md items-center justify-center mt-4"
                >
                  <Text className="text-white font-headline font-bold text-base">
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Social Logins - Simplified */}
              <View className="flex-row items-center my-6">
                <View className="flex-1 h-[1px] bg-outline-variant/20" />
                <Text className="mx-4 text-on-surface-variant font-label text-xs font-bold uppercase tracking-widest">
                  or continue with
                </Text>
                <View className="flex-1 h-[1px] bg-outline-variant/20" />
              </View>

              <View className="flex-row justify-between gap-4">
                <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3.5 bg-surface-container-low rounded-full mr-2">
                  <Text className="text-on-surface-variant font-semibold text-sm">Google</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 flex-row items-center justify-center py-3.5 bg-surface-container-low rounded-full ml-2">
                  <Text className="text-on-surface-variant font-semibold text-sm">Apple</Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row justify-center mt-8">
                <Text className="text-on-surface-variant font-medium">New to the sanctuary? </Text>
                <TouchableOpacity onPress={handleSignUp} disabled={loading}>
                  <Text className="text-primary font-bold">Create an Account</Text>
                </TouchableOpacity>
              </View>

            </View>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
