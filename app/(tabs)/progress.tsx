import React, { useState, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { getProfile, getTodayLog } from '../../lib/api';
import { useFocusEffect } from '@react-navigation/native';

export default function ProgressScreen() {
  const [profile, setProfile] = useState<any>(null);
  const [log, setLog] = useState<any>(null);
  const [weight, setWeight] = useState(165);
  const [bodyFat, setBodyFat] = useState(14.2);
  const [weightHistory, setWeightHistory] = useState([168, 167.5, 166.8, 166, 165.5, 165]);
  const [streak, setStreak] = useState(5);
  const [weightModal, setWeightModal] = useState(false);
  const [newWeight, setNewWeight] = useState('');

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const [prof, daily] = await Promise.all([getProfile(), getTodayLog()]);
        setProfile(prof);
        setLog(daily);
        // If user has logged calories today, boost their streak display
        if (daily && daily.calories_consumed > 0) {
          setStreak((s) => Math.max(s, 5));
        }
      };
      load().catch(console.error);
    }, [])
  );

  const handleLogWeight = () => {
    const w = parseFloat(newWeight);
    if (!w || w < 50 || w > 500) return;
    setWeightHistory((prev) => [...prev, w]);
    setWeight(w);
    setNewWeight('');
    setWeightModal(false);
    alert(`Weight logged: ${w} lbs`);
  };

  const calPercent = profile && log ? Math.min(100, Math.round((log.calories_consumed / profile.calorie_goal) * 100)) : 0;
  const hydPercent = profile && log ? Math.min(100, Math.round((log.hydration_ml / profile.hydration_goal) * 100)) : 0;
  const consistency = Math.min(100, Math.round((streak / 7) * 100));

  // Simple bar chart using Views
  const maxWeight = Math.max(...weightHistory);
  const minWeight = Math.min(...weightHistory);
  const weightRange = maxWeight - minWeight || 1;

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-row justify-between items-center px-6 py-4 bg-surface z-50 border-b border-outline-variant/20">
        <Text className="font-headline font-extrabold text-xl tracking-tighter text-primary">Progress Tracking</Text>
        <TouchableOpacity onPress={() => setWeightModal(true)} className="bg-primary px-4 py-2 rounded-full">
          <Text className="text-white font-bold text-sm">+ Log Weight</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>

        {/* Weekly Consistency Ring */}
        <View className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm mb-6 items-center">
          <Text className="font-headline font-bold text-lg mb-4">Weekly Consistency</Text>
          <View className="w-48 h-48 items-center justify-center relative mb-4">
            <Svg width="100%" height="100%" viewBox="0 0 200 200" style={{ transform: [{ rotate: '-90deg' }] }}>
              <Defs>
                <LinearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#006a44" />
                  <Stop offset="100%" stopColor="#7bfabb" />
                </LinearGradient>
              </Defs>
              <Circle cx="100" cy="100" r="85" stroke="#f2f4f4" strokeWidth="14" fill="transparent" />
              <Circle
                cx="100" cy="100" r="85"
                stroke="url(#progressGrad)" strokeWidth="14" fill="transparent"
                strokeDasharray={`${2 * Math.PI * 85}`}
                strokeDashoffset={`${2 * Math.PI * 85 * (1 - consistency / 100)}`}
                strokeLinecap="round"
              />
            </Svg>
            <View className="absolute items-center justify-center">
              <Text className="font-headline font-extrabold text-4xl text-primary">{consistency}%</Text>
              <Text className="text-on-surface-variant text-xs mt-1">{streak}-day streak</Text>
            </View>
          </View>
          <Text className="text-on-surface-variant text-sm text-center">
            {streak >= 7
              ? "🔥 Perfect week! You're unstoppable!"
              : streak >= 5
              ? "You're on fire! Keep logging to hit 100%."
              : "Keep going! Every day counts."}
          </Text>
        </View>

        {/* Today's Summary */}
        <View className="flex-row justify-between gap-4 mb-6">
          <View className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm flex-1">
            <Text className="text-on-surface-variant text-xs uppercase tracking-widest font-bold mb-2">Calories</Text>
            <Text className="font-headline font-bold text-3xl text-primary">{calPercent}%</Text>
            <View className="w-full bg-surface-container-low h-2 rounded-full overflow-hidden mt-3">
              <View className="bg-primary h-full rounded-full" style={{ width: `${calPercent}%` }} />
            </View>
            <Text className="text-on-surface-variant text-xs mt-2">
              {log?.calories_consumed || 0} / {profile?.calorie_goal || 2000} kcal
            </Text>
          </View>
          <View className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm flex-1">
            <Text className="text-on-surface-variant text-xs uppercase tracking-widest font-bold mb-2">Hydration</Text>
            <Text className="font-headline font-bold text-3xl text-secondary">{hydPercent}%</Text>
            <View className="w-full bg-surface-container-low h-2 rounded-full overflow-hidden mt-3">
              <View className="bg-secondary h-full rounded-full" style={{ width: `${hydPercent}%` }} />
            </View>
            <Text className="text-on-surface-variant text-xs mt-2">
              {log?.hydration_ml || 0} / {profile?.hydration_goal || 3000} ml
            </Text>
          </View>
        </View>

        {/* Weight & Body Fat */}
        <View className="flex-row justify-between gap-4 mb-6">
          <View className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm flex-1">
            <Text className="font-bold text-on-surface-variant text-xs uppercase tracking-widest mb-2">Weight</Text>
            <Text className="font-headline font-bold text-3xl">{weight} lbs</Text>
            {weightHistory.length >= 2 && (
              <Text className="text-primary text-sm mt-1 font-bold">
                ↓ {(weightHistory[0] - weight).toFixed(1)} lbs
              </Text>
            )}
          </View>
          <View className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm flex-1">
            <Text className="font-bold text-on-surface-variant text-xs uppercase tracking-widest mb-2">Body Fat</Text>
            <Text className="font-headline font-bold text-3xl">{bodyFat}%</Text>
            <Text className="text-primary text-sm mt-1 font-bold">↓ 0.3%</Text>
          </View>
        </View>

        {/* Weight History Chart */}
        <View className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm mb-6">
          <Text className="font-headline font-bold text-lg mb-4">Weight Trend</Text>
          <View className="flex-row items-end justify-between h-32 gap-1">
            {weightHistory.slice(-10).map((w, i) => {
              const height = ((w - minWeight) / weightRange) * 100 + 10;
              return (
                <View key={i} className="flex-1 items-center">
                  <View
                    className="w-full bg-primary rounded-t-lg"
                    style={{ height: `${height}%`, opacity: i === weightHistory.slice(-10).length - 1 ? 1 : 0.5 }}
                  />
                  <Text className="text-[8px] text-outline mt-1">{w.toFixed(0)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Achievements */}
        <View className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm mb-8">
          <Text className="font-headline font-bold text-lg mb-4">🏆 Achievements</Text>
          <View className="flex-row flex-wrap gap-3">
            {[
              { emoji: '🔥', label: '5-Day Streak', unlocked: streak >= 5 },
              { emoji: '💧', label: 'Hydration Hero', unlocked: hydPercent >= 80 },
              { emoji: '🥗', label: 'Meal Master', unlocked: calPercent >= 80 },
              { emoji: '⭐', label: 'Perfect Week', unlocked: streak >= 7 },
            ].map((ach, i) => (
              <View
                key={i}
                className={`px-4 py-3 rounded-2xl items-center ${
                  ach.unlocked ? 'bg-primary-fixed' : 'bg-surface-container-low opacity-40'
                }`}
              >
                <Text className="text-2xl mb-1">{ach.emoji}</Text>
                <Text className="text-xs font-bold text-center">{ach.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Log Weight Modal */}
      <Modal visible={weightModal} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-surface rounded-t-[32px] p-8">
            <Text className="font-headline font-bold text-2xl mb-2">Log Your Weight</Text>
            <Text className="text-on-surface-variant mb-6">Enter your current weight in pounds.</Text>

            <TextInput
              className="bg-surface-container-low rounded-2xl py-4 px-5 text-on-surface text-lg mb-6"
              placeholder="e.g. 164.5"
              placeholderTextColor="#94a3b8"
              value={newWeight}
              onChangeText={setNewWeight}
              keyboardType="decimal-pad"
            />

            <View className="flex-row gap-4">
              <TouchableOpacity onPress={() => setWeightModal(false)} className="flex-1 py-4 rounded-full border border-outline-variant/30 items-center">
                <Text className="font-bold text-on-surface-variant">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleLogWeight} className="flex-1 py-4 rounded-full bg-primary items-center">
                <Text className="font-bold text-white">Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
