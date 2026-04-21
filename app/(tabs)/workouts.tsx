import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, SafeAreaView, ImageBackground, Modal, ActivityIndicator } from 'react-native';
import { generateWorkoutPlan } from '../../lib/gemini';

const WORKOUT_CATEGORIES = [
  { name: 'HIIT', subtitle: 'Explosive intervals', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0N1fIq3kkSSqg_aNUtN5jcIrf5rBh3CjDCJEKdqTbyt8LR3JZjA6I_CNAOuDWl3abjY5cme6ZXkMd80A2y9PKwfUJQQm4NBo1AeKeq5W63Lk4zHE8CiGLkJpj_ts_FjQXrjlu5N5itvyAtq20CYGH8L5jaWFwbb5rKerbCL6ZBLvqtn9vnRJV9v_PqSI8eVobERaSnWr_n1B9jkIpvE7FWpx4tFt5U9HMphGe-uGvIUhaYjEg24MtEXy7ldBxwiKV88dIzAveLwrr' },
  { name: 'Yoga', subtitle: 'Mobility & Mind', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBwrwOREkUFZwGrYg_bOyw4BVReeer9zCQC3C2ZfIJzpb3d0iQ0xyEIWIZGRBMz5lIKp117jJRBt7H8eZP2C6jTvd_fBjH9sc6wyP4Lmiy_croN7zlNLUg91KxP6zzjsjP_tZ-QYDZpj7SADlZECBGiuhPssg06M0MGHax58VAbOPFmW8hKxJ8AolwjXs9te90IZXMhiaJc-GvkfDk82tLXdAigQoOqcOULJeRPES0AzCYTpOylfwpMB1L9ydcS7SKjWPgJwzO8i-Dy' },
  { name: 'Core', subtitle: 'Stability & Strength', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3w_bFuCVLeHFIa48N6J_Q3FY6D2tTnAyNI7kCahalST7vh3Alo67e6z0xPPOGnceXVgMtjTlFulwE7T9a7MMwt80RoAsFB_dZNLujzL6gPEIkBKGsZRwwka0qWdMw_uZuMLa7PG0BBxhFE9hIKftBJv4HpGVDkPzDuQzQdOqIxXMcx0aPbkTpPqBxsBquGcsC-BDdi85PdxZTO8QP5RH3vtO6gP3AHkY5KA9ccjTqQBkdU6W5vUSdpdeDrq4QFIokv9aV3T_wjtvC' },
  { name: 'Lower Body', subtitle: 'Legs & Glutes', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeYT7Fcq4kaX9YnSAcc7yIXQfrvBpARJphkrGxj1Suu1BEr4_cLTdVwCrO5s9J0NLU8gZXEPi5SpeA2kWX3fypwYztt1FtuQvxcGf8cO-9OBHFbzDSOoa7664X3cDz1hPuDAYSYrIkiwPRO5M32LyBJlSoos5AaaUFXOV3X7solxLnQE4amjzcev9_imyV83kRxGVxvyM-nE6asl1RrrLsoCZoBESl5HLXqN9tiJY-1nRmQJ1U8CGEe237YzunjNVF33TBIf4YJxAe' },
];

export default function WorkoutsScreen() {
  const [activeWorkout, setActiveWorkout] = useState<any>(null);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerInterval, setTimerIntervalRef] = useState<any>(null);
  const [aiPlan, setAiPlan] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [completedWorkouts, setCompletedWorkouts] = useState<string[]>([]);

  const startTimer = () => {
    setTimer(0);
    setTimerRunning(true);
    const id = setInterval(() => setTimer((t) => t + 1), 1000);
    setTimerIntervalRef(id);
  };

  const stopTimer = () => {
    if (timerInterval) clearInterval(timerInterval);
    setTimerRunning(false);
  };

  const completeWorkout = (name: string) => {
    stopTimer();
    setCompletedWorkouts((prev) => [...prev, name]);
    alert(`🎉 Great job! "${name}" completed in ${formatTime(timer)}!`);
    setActiveWorkout(null);
    setTimer(0);
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleGenerateAIPlan = async (focus: string) => {
    setAiLoading(true);
    const plan = await generateWorkoutPlan(focus);
    setAiPlan(plan);
    setAiLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      {/* TopAppBar */}
      <View className="flex-row justify-between items-center px-6 py-4 bg-surface z-50">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden">
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_r3pGJnGSvkuXatyI6VxHS2SBEGmT_5QF_EehA6VpiVwUa2k8WfeXtAVI8zOjGfncN4_0VgjSvAoGlfktzltOVxD8b2SMMCj1OWo8clZ8-UhiP7FgAjfKN2U_atBTXWnuYuFxZbmPphR4P-kS0fVojt5UmGK7nvL_WxWW5rpMQp5z4K-1wd3e8LUG5iIiRCj2FDc8u9tvRs11F-YoCsIODKQvr2ecTorbUaVSEK8CZbBNTLeJq14P37ZHQrXS0f5nOdrejRsaVKUn' }}
              className="w-full h-full"
            />
          </View>
          <Text className="font-headline font-extrabold text-xl tracking-tighter text-primary">Vitality Curator</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <View className="bg-primary-fixed px-3 py-1 rounded-full">
            <Text className="text-primary text-xs font-bold">{completedWorkouts.length} done</Text>
          </View>
          <TouchableOpacity className="p-2 rounded-full">
            <Text className="text-primary text-lg">🔔</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 pt-6 mb-20" showsVerticalScrollIndicator={false}>

        {/* Featured Workout Hero */}
        <View className="mb-12 relative overflow-hidden rounded-[32px] bg-surface-container-lowest h-[400px]">
          <ImageBackground
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA4I89fRzXGJ3cIunyakg33UEnt_BKWOXvtVA6Z7gi3NpSQ9x0MpTH4MpWO1HGfIOUjHuf_6gSgVuT8bFIZyWEfJBVoBPa2YVJxjpqGBOKSKHxOkcyfxut-4A4HLyUf-MuumjaydqlibCyffoB86Sh65gTu-Q7tUHtw608TX66rWyUOYDrWL7PuE1hSee5yk5e7MlbP6naCijsXa4oFM9LhRR2HAvJ-P2vpDK-y23lfuA94lxVUIz_wxBbP8uxoR088VObIQxweYbnR' }}
            className="w-full h-full justify-end p-8"
            imageStyle={{ opacity: 0.7 }}
          >
            <View className="absolute inset-0 bg-black/40" />
            <View className="relative z-10 w-full">
              <View className="self-start flex-row items-center gap-2 px-3 py-1 bg-primary rounded-full mb-6">
                <Text className="text-white text-xs">⭐</Text>
                <Text className="text-white text-[10px] font-headline font-bold uppercase tracking-widest">Featured Routine</Text>
              </View>

              <Text className="font-headline text-4xl font-extrabold text-white mb-4 tracking-tight leading-tight">
                The Zero Gravity Flow
              </Text>
              <Text className="text-white/80 font-body text-lg mb-8 max-w-md">
                Master your own weight with this explosive 20-minute calisthenics routine.
              </Text>

              <View className="flex-row flex-wrap gap-4">
                <TouchableOpacity
                  onPress={() => {
                    setActiveWorkout({
                      name: 'The Zero Gravity Flow',
                      exercises: [
                        { name: 'Burpees', reps: '3 x 10' },
                        { name: 'Push-ups', reps: '3 x 15' },
                        { name: 'Jump Squats', reps: '3 x 12' },
                        { name: 'Mountain Climbers', reps: '3 x 20' },
                        { name: 'Plank Hold', reps: '3 x 45s' },
                      ],
                    });
                    startTimer();
                  }}
                  className="bg-primary flex-row items-center gap-2 px-8 py-4 rounded-full shadow-sm"
                >
                  <Text className="text-white font-bold">▶ Start Session</Text>
                </TouchableOpacity>

                <View className="flex-row items-center gap-4 bg-white/20 px-6 py-4 rounded-full">
                  <View className="flex-row items-center gap-1.5">
                    <Text className="text-primary-fixed text-xs">⏱</Text>
                    <Text className="text-white font-headline font-medium">20m</Text>
                  </View>
                  <View className="w-[1px] h-4 bg-white/20" />
                  <View className="flex-row items-center gap-1.5">
                    <Text className="text-primary-fixed text-xs">⚡</Text>
                    <Text className="text-white font-headline font-medium">High</Text>
                  </View>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>

        {/* Categories Grid with AI Generation */}
        <View className="mb-12">
          <View className="flex-row justify-between items-end mb-6">
            <View>
              <Text className="font-headline text-2xl font-bold tracking-tight text-on-surface">Target Your Energy</Text>
              <Text className="text-on-surface-variant font-body mt-1">Tap a category for an AI-generated plan</Text>
            </View>
          </View>

          <View className="flex-row flex-wrap justify-between gap-y-4">
            {WORKOUT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.name}
                onPress={() => handleGenerateAIPlan(cat.name)}
                className="w-[48%] aspect-[4/5] rounded-3xl overflow-hidden relative"
              >
                <Image source={{ uri: cat.image }} className="w-full h-full absolute" />
                <View className="absolute inset-0 bg-black/30" />
                <View className="absolute bottom-0 p-4">
                  <Text className="font-headline text-2xl font-bold text-white mb-1">{cat.name}</Text>
                  <Text className="text-white/70 text-sm">{cat.subtitle}</Text>
                </View>
                {completedWorkouts.includes(cat.name) && (
                  <View className="absolute top-3 right-3 bg-primary px-2 py-1 rounded-full">
                    <Text className="text-white text-[10px] font-bold">✓ Done</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Active Workout Timer Modal */}
      <Modal visible={!!activeWorkout} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-surface rounded-t-[32px] p-8">
            <Text className="font-headline font-bold text-2xl mb-1">{activeWorkout?.name}</Text>
            <Text className="text-on-surface-variant mb-6">Follow along and complete each exercise</Text>

            {/* Timer */}
            <View className="items-center mb-8">
              <Text className="font-headline font-extrabold text-6xl text-primary">{formatTime(timer)}</Text>
              <Text className="text-on-surface-variant text-sm mt-1">Elapsed Time</Text>
            </View>

            {/* Exercise List */}
            <ScrollView className="max-h-60 mb-6">
              {activeWorkout?.exercises?.map((ex: any, i: number) => (
                <View key={i} className="flex-row items-center justify-between py-3 border-b border-outline-variant/10">
                  <View className="flex-row items-center gap-3">
                    <View className="w-8 h-8 rounded-full bg-primary-fixed items-center justify-center">
                      <Text className="text-primary font-bold text-sm">{i + 1}</Text>
                    </View>
                    <Text className="font-headline font-bold text-base">{ex.name}</Text>
                  </View>
                  <Text className="text-on-surface-variant font-medium">{ex.reps}</Text>
                </View>
              ))}
            </ScrollView>

            <View className="flex-row gap-4">
              <TouchableOpacity
                onPress={() => { stopTimer(); setActiveWorkout(null); setTimer(0); }}
                className="flex-1 py-4 rounded-full border border-outline-variant/30 items-center"
              >
                <Text className="font-bold text-on-surface-variant">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => completeWorkout(activeWorkout?.name)}
                className="flex-1 py-4 rounded-full bg-primary items-center"
              >
                <Text className="font-bold text-white">✅ Complete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* AI Workout Plan Modal */}
      <Modal visible={!!aiPlan || aiLoading} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-surface rounded-t-[32px] p-8">
            {aiLoading ? (
              <View className="items-center py-12">
                <ActivityIndicator size="large" color="#006a44" />
                <Text className="text-on-surface-variant mt-4 font-headline font-bold">Generating AI workout plan...</Text>
              </View>
            ) : aiPlan ? (
              <>
                <Text className="font-headline font-bold text-2xl mb-1">✨ {aiPlan.name}</Text>
                <Text className="text-on-surface-variant mb-6">AI-generated • {aiPlan.duration}</Text>

                {aiPlan.exercises?.map((ex: any, i: number) => (
                  <View key={i} className="flex-row items-center justify-between py-3 border-b border-outline-variant/10">
                    <View className="flex-row items-center gap-3">
                      <View className="w-8 h-8 rounded-full bg-primary-fixed items-center justify-center">
                        <Text className="text-primary font-bold text-sm">{i + 1}</Text>
                      </View>
                      <Text className="font-headline font-bold text-base">{ex.name}</Text>
                    </View>
                    <Text className="text-on-surface-variant font-medium">{ex.reps}</Text>
                  </View>
                ))}

                <View className="flex-row gap-4 mt-6">
                  <TouchableOpacity
                    onPress={() => setAiPlan(null)}
                    className="flex-1 py-4 rounded-full border border-outline-variant/30 items-center"
                  >
                    <Text className="font-bold text-on-surface-variant">Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setActiveWorkout(aiPlan);
                      setAiPlan(null);
                      startTimer();
                    }}
                    className="flex-1 py-4 rounded-full bg-primary items-center"
                  >
                    <Text className="font-bold text-white">▶ Start</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
