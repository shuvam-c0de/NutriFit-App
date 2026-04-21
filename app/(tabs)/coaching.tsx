import React, { useState, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { getProfile, getTodayLog } from '../../lib/api';
import { generateCoachingTip, askGemini } from '../../lib/gemini';
import { useFocusEffect } from '@react-navigation/native';

export default function CoachingScreen() {
  const [profile, setProfile] = useState<any>(null);
  const [log, setLog] = useState<any>(null);
  const [dailyTip, setDailyTip] = useState('');
  const [tipLoading, setTipLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const [prof, daily] = await Promise.all([getProfile(), getTodayLog()]);
        setProfile(prof);
        setLog(daily);
      };
      load().catch(console.error);
    }, [])
  );

  const fetchDailyTip = async () => {
    if (!profile || !log) return;
    setTipLoading(true);
    const tip = await generateCoachingTip({
      caloriesConsumed: log.calories_consumed,
      calorieGoal: profile.calorie_goal,
      hydrationMl: log.hydration_ml,
      hydrationGoal: profile.hydration_goal,
    });
    setDailyTip(tip);
    setTipLoading(false);
  };

  const handleAskCoach = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    const prompt = `You are an expert wellness coach named "Vitality Coach" in the NutriFit app. The user's stats: ${log?.calories_consumed || 0}/${profile?.calorie_goal || 2000} kcal consumed, ${log?.hydration_ml || 0}/${profile?.hydration_goal || 3000}ml water. 

The user asks: "${userMsg}"

Give a helpful, concise, and motivational response (3-4 sentences max). Be specific and actionable.`;

    const response = await askGemini(prompt);
    setChatMessages((prev) => [...prev, { role: 'ai', text: response || "I'm here to help! Try asking about nutrition, hydration, or workout tips." }]);
    setChatLoading(false);
  };

  const ARTICLES = [
    {
      title: 'The Science of Hydration',
      summary: 'Learn how water impacts your metabolic rate and recovery.',
      emoji: '💧',
      color: 'bg-secondary-container',
    },
    {
      title: 'Mastering the Push-Up',
      summary: 'Form checks for maximum chest and core engagement.',
      emoji: '💪',
      color: 'bg-tertiary-fixed',
    },
    {
      title: 'Sleep & Recovery',
      summary: 'Why 7-9 hours is the secret weapon for muscle growth.',
      emoji: '😴',
      color: 'bg-primary-fixed',
    },
    {
      title: 'Meal Timing Strategies',
      summary: 'When you eat matters as much as what you eat.',
      emoji: '⏰',
      color: 'bg-surface-container-low',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={90}
      >
        <View className="flex-row justify-between items-center px-6 py-4 bg-surface z-50 border-b border-outline-variant/20">
          <Text className="font-headline font-extrabold text-xl tracking-tighter text-primary">Coaching & Insights</Text>
        </View>

        <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>

          {/* AI Daily Focus */}
          <View className="bg-primary-container p-6 rounded-3xl mb-6">
            <View className="flex-row justify-between items-start mb-2">
              <Text className="text-on-primary-container font-headline font-bold text-2xl">✨ Daily Focus</Text>
              <TouchableOpacity onPress={fetchDailyTip} disabled={tipLoading}>
                <Text className="text-on-primary-container font-bold text-sm">{tipLoading ? '⏳' : '🔄'}</Text>
              </TouchableOpacity>
            </View>
            {tipLoading ? (
              <ActivityIndicator color="#fff" className="py-4" />
            ) : (
              <Text className="text-on-primary-container/80 text-base leading-relaxed">
                {dailyTip || (profile && log
                  ? `You've consumed ${log.calories_consumed} of ${profile.calorie_goal} kcal today. ${log.hydration_ml < profile.hydration_goal / 2 ? 'Remember to stay hydrated!' : 'Good hydration progress!'} Tap refresh for an AI-generated tip.`
                  : 'Loading your personalized coaching...'
                )}
              </Text>
            )}
          </View>

          {/* Quick Stats */}
          {profile && log && (
            <View className="flex-row gap-3 mb-8">
              <View className="flex-1 bg-surface-container-lowest p-4 rounded-2xl shadow-sm items-center">
                <Text className="text-2xl font-bold font-headline text-primary">
                  {Math.round((log.calories_consumed / profile.calorie_goal) * 100)}%
                </Text>
                <Text className="text-[10px] uppercase tracking-widest text-outline font-bold mt-1">Calories</Text>
              </View>
              <View className="flex-1 bg-surface-container-lowest p-4 rounded-2xl shadow-sm items-center">
                <Text className="text-2xl font-bold font-headline text-secondary">
                  {Math.round((log.hydration_ml / profile.hydration_goal) * 100)}%
                </Text>
                <Text className="text-[10px] uppercase tracking-widest text-outline font-bold mt-1">Hydration</Text>
              </View>
              <View className="flex-1 bg-surface-container-lowest p-4 rounded-2xl shadow-sm items-center">
                <Text className="text-2xl font-bold font-headline text-tertiary">
                  {Math.max(0, profile.calorie_goal - log.calories_consumed)}
                </Text>
                <Text className="text-[10px] uppercase tracking-widest text-outline font-bold mt-1">Kcal Left</Text>
              </View>
            </View>
          )}

          {/* AI Chat Coach */}
          <View className="bg-surface-container-lowest rounded-3xl shadow-sm mb-8 overflow-hidden">
            <View className="p-6 border-b border-outline-variant/10">
              <Text className="font-headline font-bold text-xl">🤖 Ask Your Coach</Text>
              <Text className="text-on-surface-variant text-sm mt-1">Get personalized advice powered by Gemini AI</Text>
            </View>

            {/* Chat Messages */}
            <View className="p-4 min-h-[120px]">
              {chatMessages.length === 0 && (
                <View className="items-center py-6">
                  <Text className="text-on-surface-variant text-sm text-center">
                    Try: "What should I eat for dinner?" or "How can I hit my protein goal?"
                  </Text>
                </View>
              )}
              {chatMessages.map((msg, i) => (
                <View
                  key={i}
                  className={`mb-3 p-4 rounded-2xl max-w-[85%] ${
                    msg.role === 'user'
                      ? 'bg-primary self-end ml-auto'
                      : 'bg-surface-container-low self-start'
                  }`}
                >
                  <Text className={msg.role === 'user' ? 'text-white' : 'text-on-surface'}>
                    {msg.text}
                  </Text>
                </View>
              ))}
              {chatLoading && (
                <View className="self-start bg-surface-container-low p-4 rounded-2xl mb-3">
                  <Text className="text-on-surface-variant">Thinking... 🤔</Text>
                </View>
              )}
            </View>

            {/* Chat Input */}
            <View className="flex-row items-center p-4 border-t border-outline-variant/10 gap-3">
              <TextInput
                className="flex-1 bg-surface-container-low rounded-2xl py-3 px-4 text-on-surface"
                placeholder="Ask anything about wellness..."
                placeholderTextColor="#94a3b8"
                value={chatInput}
                onChangeText={setChatInput}
                onSubmitEditing={handleAskCoach}
              />
              <TouchableOpacity
                onPress={handleAskCoach}
                disabled={chatLoading || !chatInput.trim()}
                className="w-12 h-12 bg-primary rounded-full items-center justify-center"
              >
                <Text className="text-white font-bold">→</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Articles */}
          <View className="mb-8">
            <Text className="font-headline font-bold text-xl mb-4">📚 Wellness Library</Text>
            {ARTICLES.map((article, i) => (
              <TouchableOpacity
                key={i}
                className="flex-row items-center gap-4 mb-4 bg-surface-container-lowest p-4 rounded-2xl shadow-sm"
                onPress={() => alert(`Article: ${article.title}\n\n${article.summary}`)}
              >
                <View className={`w-14 h-14 rounded-2xl ${article.color} items-center justify-center`}>
                  <Text className="text-2xl">{article.emoji}</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-headline font-bold text-base">{article.title}</Text>
                  <Text className="text-on-surface-variant text-sm mt-1">{article.summary}</Text>
                </View>
                <Text className="text-outline">→</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
