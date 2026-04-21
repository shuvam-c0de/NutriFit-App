import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Modal, TextInput } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { getProfile, getTodayLog, updateTodayLog } from '../../lib/api';
import { generateCoachingTip } from '../../lib/gemini';
import { useFocusEffect } from '@react-navigation/native';

export default function DailyDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [log, setLog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiTip, setAiTip] = useState('');
  const [tipLoading, setTipLoading] = useState(false);
  const [mealModalVisible, setMealModalVisible] = useState(false);
  const [customCals, setCustomCals] = useState('');

  const loadData = async () => {
    try {
      const [prof, daily] = await Promise.all([getProfile(), getTodayLog()]);
      setProfile(prof);
      setLog(daily);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reload data every time the tab is focused
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleLogMeal = async () => {
    const cals = parseInt(customCals) || 400;
    if (!log) return;
    const newCals = log.calories_consumed + cals;
    setLog({ ...log, calories_consumed: newCals });
    await updateTodayLog({ calories_consumed: newCals });
    setMealModalVisible(false);
    setCustomCals('');
  };

  const handleHydrate = async () => {
    if (!log) return;
    const newHydration = log.hydration_ml + 250;
    setLog({ ...log, hydration_ml: newHydration });
    await updateTodayLog({ hydration_ml: newHydration });
  };

  const fetchAiTip = async () => {
    if (!profile || !log) return;
    setTipLoading(true);
    const tip = await generateCoachingTip({
      caloriesConsumed: log.calories_consumed,
      calorieGoal: profile.calorie_goal,
      hydrationMl: log.hydration_ml,
      hydrationGoal: profile.hydration_goal,
    });
    setAiTip(tip);
    setTipLoading(false);
  };

  useEffect(() => {
    if (profile && log && !aiTip) {
      fetchAiTip();
    }
  }, [profile, log]);

  if (loading || !profile || !log) {
    return (
      <SafeAreaView className="flex-1 bg-surface justify-center items-center">
        <ActivityIndicator size="large" color="#006a44" />
      </SafeAreaView>
    );
  }

  const calLeft = Math.max(0, profile.calorie_goal - log.calories_consumed);
  const calPercent = Math.min(1, log.calories_consumed / profile.calorie_goal);
  const strokeDashoffset = 691 - (calPercent * 691);
  const hydrationPercent = Math.min(100, Math.round((log.hydration_ml / profile.hydration_goal) * 100));
  const hydrationLiters = (log.hydration_ml / 1000).toFixed(1);

  return (
    <SafeAreaView className="flex-1 bg-surface">
      {/* TopAppBar */}
      <View className="flex-row justify-between items-center px-6 py-4 bg-surface z-50">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full overflow-hidden bg-surface-container">
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwncXO7Q63mUBOMqUSJS_xNSpyUM64t_er5x1fh3yFJTgwX62qZnzyHDpEUPIm29r6O-3zlwDOGXxRz_nW7NkdCLDEzj0nnjlWqwxOL2OJHjOR7_UBSEYAizg8a16YjgOJzgsdXwll_lnEUc-dVJ1tGzZvHCuGjrXhd05eYA-0UGsEkNXQct3F1FOLwLXqC8bRmRJUkRe0H6D4QULG65fcWu9mIsuyS3cjf4nSWR_SMeaOi384xYp6Ff2EIMRcIuJRoIW0EgRIZtj-' }}
              className="w-full h-full"
            />
          </View>
          <Text className="text-xl font-extrabold text-primary tracking-tighter">
            Vitality Curator
          </Text>
        </View>
        <TouchableOpacity className="w-10 h-10 items-center justify-center rounded-full bg-surface-container">
          <Text className="text-primary text-lg">🔔</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 pt-4 space-y-8 mb-20" showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View className="space-y-4 mb-6 mt-4">
          <Text className="text-secondary font-medium tracking-wide uppercase text-xs mb-1">
            Daily Overview
          </Text>
          <Text className="text-4xl font-bold text-on-surface tracking-tight leading-tight mb-4">
            {calPercent >= 0.8
              ? <>Your vitality is <Text className="text-primary">blooming</Text> today.</>
              : calPercent >= 0.4
              ? <>Keep <Text className="text-primary">nourishing</Text> yourself.</>
              : <>Let's <Text className="text-primary">fuel</Text> your day.</>
            }
          </Text>
          <View className="flex-row gap-4 pt-2">
            <TouchableOpacity onPress={() => setMealModalVisible(true)} className="bg-primary flex-row items-center justify-center gap-2 px-6 py-3 rounded-full shadow-sm">
              <Text className="text-white font-bold">➕ Log Meal</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleHydrate} className="bg-secondary-container flex-row items-center justify-center gap-2 px-6 py-3 rounded-full ml-4">
              <Text className="text-on-secondary-container font-bold">💧 +250ml</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Circular Progress Gauge */}
        <View className="items-center justify-center mb-8 relative">
          <View className="w-64 h-64 items-center justify-center relative">
            <Svg width="100%" height="100%" viewBox="0 0 256 256" style={{ transform: [{ rotate: '-90deg' }] }}>
              <Defs>
                <LinearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#006a44" />
                  <Stop offset="100%" stopColor="#7bfabb" />
                </LinearGradient>
              </Defs>
              <Circle cx="128" cy="128" r="110" stroke="#f2f4f4" strokeWidth="12" fill="transparent" />
              <Circle
                cx="128" cy="128" r="110"
                stroke="url(#gradient)" strokeWidth="12" fill="transparent"
                strokeDasharray="691" strokeDashoffset={strokeDashoffset} strokeLinecap="round"
              />
            </Svg>
            <View className="absolute items-center justify-center">
              <Text className="text-4xl font-extrabold text-on-surface font-headline">{calLeft.toLocaleString()}</Text>
              <Text className="text-sm font-medium text-outline uppercase tracking-widest mt-1">kcal left</Text>
            </View>
          </View>
        </View>

        {/* Macro Bento Grid */}
        <View className="flex-row flex-wrap justify-between mb-8 gap-y-4">
          {/* Proteins */}
          <View className="bg-surface-container-lowest p-6 rounded-3xl w-[48%] shadow-sm">
            <View className="flex-row justify-between items-start mb-4">
              <Text className="text-xl">🥚</Text>
              <View className="bg-primary-fixed/30 px-2 py-1 rounded-lg">
                <Text className="text-xs font-bold text-primary">{Math.round(calPercent * 65)}%</Text>
              </View>
            </View>
            <View>
              <Text className="text-2xl font-bold font-headline">{Math.round(log.calories_consumed * 0.3 / 4)}g</Text>
              <Text className="text-sm text-outline font-medium mb-3 mt-1">Protein</Text>
            </View>
            <View className="w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
              <View className="bg-primary h-full" style={{ width: `${Math.min(100, calPercent * 65)}%` }} />
            </View>
          </View>

          {/* Carbs */}
          <View className="bg-surface-container-lowest p-6 rounded-3xl w-[48%] shadow-sm">
            <View className="flex-row justify-between items-start mb-4">
              <Text className="text-xl">🍞</Text>
              <View className="bg-secondary-fixed/30 px-2 py-1 rounded-lg">
                <Text className="text-xs font-bold text-secondary">{Math.round(calPercent * 42)}%</Text>
              </View>
            </View>
            <View>
              <Text className="text-2xl font-bold font-headline">{Math.round(log.calories_consumed * 0.45 / 4)}g</Text>
              <Text className="text-sm text-outline font-medium mb-3 mt-1">Carbs</Text>
            </View>
            <View className="w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
              <View className="bg-secondary h-full" style={{ width: `${Math.min(100, calPercent * 42)}%` }} />
            </View>
          </View>

          {/* Hydration */}
          <View className="bg-surface-container-lowest p-6 rounded-3xl w-full shadow-sm mt-4">
            <View className="flex-row justify-between items-start mb-4">
              <Text className="text-xl">💧</Text>
              <View className="bg-tertiary-fixed/30 px-2 py-1 rounded-lg">
                <Text className="text-xs font-bold text-tertiary">{hydrationPercent}%</Text>
              </View>
            </View>
            <View>
              <Text className="text-2xl font-bold font-headline">{hydrationLiters}L</Text>
              <Text className="text-sm text-outline font-medium mb-3 mt-1">Hydration ({log.hydration_ml}ml / {profile.hydration_goal}ml)</Text>
            </View>
            <View className="w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
              <View className="bg-tertiary h-full" style={{ width: `${hydrationPercent}%` }} />
            </View>
          </View>
        </View>

        {/* AI Daily Insight */}
        <View className="mb-10 pb-8 mt-4">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold font-headline">✨ AI Daily Insight</Text>
            <TouchableOpacity onPress={fetchAiTip} disabled={tipLoading}>
              <Text className="text-primary font-bold text-sm">{tipLoading ? '...' : '🔄 Refresh'}</Text>
            </TouchableOpacity>
          </View>
          <View className="bg-surface-container-low p-6 rounded-3xl flex-row items-center gap-4">
            <View className="w-12 h-12 rounded-full bg-primary-fixed items-center justify-center shrink-0">
              <Text className="text-xl">{tipLoading ? '⏳' : '🤖'}</Text>
            </View>
            <Text className="text-on-surface-variant leading-relaxed flex-1">
              {tipLoading
                ? 'Generating personalized insight...'
                : aiTip || `You've consumed ${log.calories_consumed} kcal so far. ${calLeft > 0 ? `You have ${calLeft} kcal remaining.` : 'You\'ve reached your daily goal!'}`
              }
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Log Meal Modal */}
      <Modal visible={mealModalVisible} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-surface rounded-t-[32px] p-8">
            <Text className="font-headline font-bold text-2xl mb-2">Log a Meal</Text>
            <Text className="text-on-surface-variant mb-6">Enter the calories for your meal.</Text>

            <View className="flex-row gap-3 mb-6">
              {[200, 400, 600].map((val) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setCustomCals(String(val))}
                  className={`flex-1 py-3 rounded-2xl items-center ${customCals === String(val) ? 'bg-primary' : 'bg-surface-container-low'}`}
                >
                  <Text className={`font-bold ${customCals === String(val) ? 'text-white' : 'text-on-surface'}`}>{val} kcal</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              className="bg-surface-container-low rounded-2xl py-4 px-5 text-on-surface text-lg mb-6"
              placeholder="Or enter custom calories..."
              placeholderTextColor="#94a3b8"
              value={customCals}
              onChangeText={setCustomCals}
              keyboardType="numeric"
            />

            <View className="flex-row gap-4">
              <TouchableOpacity onPress={() => setMealModalVisible(false)} className="flex-1 py-4 rounded-full border border-outline-variant/30 items-center">
                <Text className="font-bold text-on-surface-variant">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleLogMeal} className="flex-1 py-4 rounded-full bg-primary items-center">
                <Text className="font-bold text-white">Log It</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
