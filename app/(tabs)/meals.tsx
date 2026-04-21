import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator, Modal } from 'react-native';
import { getTodayLog, updateTodayLog, getProfile } from '../../lib/api';
import { generateRecipe } from '../../lib/gemini';
import { useFocusEffect } from '@react-navigation/native';

const MEAL_IMAGES: Record<string, string> = {
  Breakfast: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDftSxBnvRSR54woF-T-Ji3A27bDPI-ZmZStE34mIRrgOO3_NUIM2pq3QydDP6RUgkvQ3w-XaPxVxKRmz49w457OKAI1-5xtTOzNdhvKnty-0nuZbwjKZJSOygXr6MdJwBZBCM5rfOiSkVtRp3F0jkfr-JrtPdUOBwXAfSVJx61FbDei0mMtNEFEg0FC03QvCX__ZBgHM5BeRZPxs67RwLljPAyYlxvWTbbVzXrx9Ylwko8a-GA23F2PF-GOUqnTNp27zoHJyk0MVZd',
  Lunch: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdR_1mKDpfvpNjPsajPXxfBMsCL_0_4IgQ7keLVq3x-Q9CxgeyvjZ6LNzdY7mcS5rhXSlnm-9mfcnT6qY4nuGC--WJdgPF3D1SdkuCAY9mTd-ot6x9Sa5MAuLSWxXr21Bw_CHXt9D1odvw9oHwlK6geLqtyD3TVMnhsHSlIkutPX4u8_zp79mIkoIXJYiTuVADV1MwNngA8OYyRoChmK36lQQIqVwR1Q6OLZf6iGE_Y8lLL9V3B9S0MqNaRNWzZtRmG1_eqOfEeIvS',
  Dinner: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBEnVKLmRmF6uJ9ZTbJ7NCWN_jb_tVkZPOMlugCu9cCjO8tTuyKG_AsBBlNOlU-0Eqwfl2oTkjz6QG-wWBsL92XitIN1mxDVeojoTItgm1ZM0VmSNT6hm1vh95K6VFwjsbugLWli3UwUQrPQUvVmiD79M3ns0bsubA022glDqwXVJQuBLpoGZ81aCWQbmkuzk1l7Dy9nRKn20WVttfEoYmL3_JDV8Nj31rAlgEhWUsk2SZ2rA03qFG7Q8EQaYWqYTp4il5ftY7B1F6Y',
  Snack: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBvyGcaZrh-OPURBfm39DPPjz7lgPAMu76D_SbhO-23jL6DD2BX_oIGtOKVwogh-buEbraikpcXtS6fSK5N5ucWJHQGkNvb3St5af0R5yFRcjnsDYpWtIP7WWk-cAjcUOHUpL0RVVbuJ2xLdNpO6kzBIcky7hF8xhWU12gPVB4griRpIOlj1eBDm2M-gER4NxAwLP-kY9HMjoIwqpEkSRPleg1hga4k0SzIQEb53VFzUkXCCj74qVKC0Tt6JQZpXQ0FmmYUGkNaiH-v',
};

// Default meal plan data
const DEFAULT_MEALS = [
  {
    type: 'Breakfast',
    name: 'Avocado & Poached Egg Sourdough',
    description: 'Creamy smashed avocado with lime, two soft-poached eggs, and a sprinkle of red pepper flakes on toasted artisanal sourdough.',
    calories: 380, protein: 20, carbs: 35, fat: 18, prepTime: '10 min',
    tags: ['High Protein', 'Vegetarian'],
    ingredients: ['Sourdough bread', 'Avocado', 'Eggs', 'Lime', 'Red pepper flakes'],
    steps: ['Toast the sourdough.', 'Smash avocado with lime.', 'Poach eggs.', 'Assemble and season.'],
  },
  {
    type: 'Lunch',
    name: 'Mediterranean Quinoa Power Bowl',
    description: 'Herbed quinoa topped with grilled chicken, kalamata olives, cucumber, cherry tomatoes, and roasted garlic hummus.',
    calories: 520, protein: 38, carbs: 48, fat: 16, prepTime: '15 min',
    tags: ['Low Carb', 'Gluten-Free'],
    ingredients: ['Quinoa', 'Chicken breast', 'Kalamata olives', 'Cucumber', 'Cherry tomatoes', 'Hummus'],
    steps: ['Cook quinoa.', 'Grill chicken.', 'Chop vegetables.', 'Assemble bowl with hummus.'],
  },
  {
    type: 'Dinner',
    name: 'Wild-Caught Miso Salmon',
    description: 'Rich in Omega-3, this glazed salmon is served with lemon-zest asparagus and brown rice.',
    calories: 640, protein: 42, carbs: 52, fat: 18, prepTime: '25 min',
    tags: ['Omega-3 Rich', 'High Protein'],
    ingredients: ['Salmon fillet', 'White miso paste', 'Asparagus', 'Brown rice', 'Lemon'],
    steps: ['Marinate salmon in miso.', 'Cook brown rice.', 'Pan-sear salmon.', 'Roast asparagus with lemon zest.'],
  },
];

export default function MealPlannerScreen() {
  const [log, setLog] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [meals, setMeals] = useState(DEFAULT_MEALS);
  const [recipeModal, setRecipeModal] = useState<any>(null);
  const [aiGenerating, setAiGenerating] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getTodayLog().then(setLog).catch(console.error);
      getProfile().then(setProfile).catch(console.error);
    }, [])
  );

  const handlePrepareMeal = async (cals: number, mealName: string) => {
    if (!log) return;
    const newCals = log.calories_consumed + cals;
    setLog({ ...log, calories_consumed: newCals });
    await updateTodayLog({ calories_consumed: newCals });
    alert(`✅ Logged "${mealName}" — ${cals} kcal added to today's total!`);
  };

  const handleSwapMeal = async (mealType: string, index: number) => {
    setAiGenerating(mealType);
    const calTarget = mealType === 'Breakfast' ? 400 : mealType === 'Lunch' ? 550 : 650;
    const recipe = await generateRecipe({
      mealType,
      calorieTarget: calTarget,
      dietary: 'balanced, whole foods',
    });

    const updated = [...meals];
    updated[index] = {
      type: mealType,
      name: recipe.name,
      description: recipe.description,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      prepTime: recipe.prepTime,
      tags: ['AI Generated'],
      ingredients: recipe.ingredients,
      steps: recipe.steps,
    };
    setMeals(updated);
    setAiGenerating(null);
  };

  const todayCals = log?.calories_consumed || 0;
  const goalCals = profile?.calorie_goal || 2000;

  return (
    <SafeAreaView className="flex-1 bg-surface">
      {/* TopAppBar */}
      <View className="flex-row justify-between items-center px-6 py-4 bg-surface z-50">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full bg-surface-container-highest overflow-hidden">
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBqKpMReXgn3QKUhR3f5sT5mEj7dx7xDaJMLdB0ldbeJakMXOZL6zMaXPWmvUTG9D_l084O6OREtads5RypzLhuKe_6_rHyqftoFab5IAcvhqupqWaTiNXVciQ_03PmvO4hxAwqCz5I0X0-xwdQpjYRHikoguUHqRc7k_BpzntRs4R7M54ylkebFYc7CfIEJsnNkYvEunAm3RWcBTS9j8b0aG7FY4ErJnNbgCkQLVGv_Vi3nz-BjzYvAX1yTQwBjFYyuxIjwfsfVrIA' }}
              className="w-full h-full"
            />
          </View>
          <Text className="text-xl font-extrabold text-primary tracking-tighter">Vitality Curator</Text>
        </View>
        <TouchableOpacity>
          <Text className="text-xl">🔔</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 pt-6 mb-20" showsVerticalScrollIndicator={false}>
        {/* Editorial Header */}
        <View className="mb-10">
          <Text className="text-primary font-bold tracking-[2px] uppercase text-[10px] mb-2">Weekly Ritual</Text>
          <Text className="text-4xl font-extrabold tracking-tighter text-on-surface leading-tight">
            Nourish Your{'\n'}
            <Text className="text-primary">Inner Vitality.</Text>
          </Text>
        </View>

        {/* Macro Stats */}
        <View className="flex-row flex-wrap justify-between gap-y-4 mb-12">
          <View className="bg-surface-container-lowest p-6 rounded-3xl w-[48%] justify-between h-40 shadow-sm">
            <Text className="text-primary text-xl">🔥</Text>
            <View>
              <Text className="text-3xl font-bold font-headline">{todayCals}</Text>
              <Text className="text-xs font-medium uppercase tracking-widest text-outline">of {goalCals} Kcal</Text>
            </View>
          </View>

          <View className="bg-primary-container p-6 rounded-3xl w-[48%] justify-between h-40 shadow-sm">
            <Text className="text-xl">🥚</Text>
            <View>
              <Text className="text-3xl font-bold font-headline text-white">{Math.round(todayCals * 0.3 / 4)}g</Text>
              <Text className="text-xs font-medium uppercase tracking-widest text-white/80">Protein</Text>
            </View>
          </View>

          <View className="bg-secondary-container p-6 rounded-3xl w-[48%] justify-between h-40 shadow-sm mt-2">
            <Text className="text-xl">🌾</Text>
            <View>
              <Text className="text-3xl font-bold font-headline text-on-secondary-container">{Math.round(todayCals * 0.45 / 4)}g</Text>
              <Text className="text-xs font-medium uppercase tracking-widest text-on-secondary-container/80">Carbs</Text>
            </View>
          </View>

          <View className="bg-surface-container-lowest p-6 rounded-3xl w-[48%] justify-between h-40 shadow-sm border border-outline-variant/10 mt-2">
            <Text className="text-primary text-xl">💧</Text>
            <View>
              <Text className="text-3xl font-bold font-headline">{((log?.hydration_ml || 0) / 1000).toFixed(1)}L</Text>
              <Text className="text-xs font-medium uppercase tracking-widest text-outline">Hydration</Text>
            </View>
          </View>
        </View>

        {/* Meal Timeline */}
        <View className="space-y-12">
          {meals.map((meal, index) => (
            <View key={`${meal.type}-${index}`} className="mb-10">
              <View className="flex-row items-center gap-4 mb-6">
                <View className="h-[1px] flex-1 bg-outline-variant/30" />
                <Text className="text-xl font-bold font-headline tracking-tight px-4">{meal.type}</Text>
                <View className="h-[1px] flex-1 bg-outline-variant/30" />
              </View>

              <View className="gap-6">
                <View className="rounded-3xl overflow-hidden aspect-[4/3] relative w-full">
                  <Image
                    source={{ uri: MEAL_IMAGES[meal.type] || MEAL_IMAGES.Dinner }}
                    className="w-full h-full"
                  />
                  <View className="absolute bottom-4 left-4 bg-surface-container-lowest/90 px-3 py-1 rounded-full flex-row items-center gap-1">
                    <View className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <Text className="text-[10px] font-bold uppercase tracking-widest">{meal.calories} Kcal</Text>
                  </View>
                </View>

                <View>
                  <Text className="text-2xl font-bold font-headline leading-tight mb-2">{meal.name}</Text>
                  <Text className="text-on-surface-variant text-sm leading-relaxed mb-4">{meal.description}</Text>

                  <View className="flex-row flex-wrap gap-2 mb-6">
                    {meal.tags.map((tag) => (
                      <View key={tag} className="bg-tertiary-fixed px-3 py-1 rounded-full">
                        <Text className="text-on-tertiary-fixed text-[10px] font-bold uppercase tracking-widest">{tag}</Text>
                      </View>
                    ))}
                  </View>

                  <View className="flex-row gap-4">
                    <TouchableOpacity
                      onPress={() => setRecipeModal(meal)}
                      className="bg-primary px-6 py-3 rounded-full flex-1 items-center justify-center"
                    >
                      <Text className="text-white text-sm font-bold tracking-tight">View Recipe</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleSwapMeal(meal.type, index)}
                      disabled={aiGenerating === meal.type}
                      className="px-6 py-3 rounded-full border border-primary/20 items-center justify-center"
                    >
                      <Text className="text-primary text-sm font-bold tracking-tight">
                        {aiGenerating === meal.type ? '⏳ AI...' : '🔄 Swap'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          ))}

          {/* Log Any Meal */}
          <View className="bg-primary-fixed/10 rounded-[40px] p-6 mb-10 items-center">
            <Text className="text-lg font-bold font-headline mb-2">Quick Log</Text>
            <Text className="text-on-surface-variant text-sm text-center mb-6">Tap to quickly log a meal from above</Text>
            <View className="flex-row flex-wrap gap-3 justify-center">
              {meals.map((meal) => (
                <TouchableOpacity
                  key={meal.type}
                  onPress={() => handlePrepareMeal(meal.calories, meal.name)}
                  className="bg-primary px-5 py-3 rounded-2xl"
                >
                  <Text className="text-white font-bold text-sm">Log {meal.type} ({meal.calories})</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Recipe Detail Modal */}
      <Modal visible={!!recipeModal} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-surface rounded-t-[32px] p-8 max-h-[80%]">
            <ScrollView showsVerticalScrollIndicator={false}>
              {recipeModal && (
                <>
                  <Text className="font-headline font-bold text-2xl mb-1">{recipeModal.name}</Text>
                  <Text className="text-on-surface-variant mb-6">{recipeModal.description}</Text>

                  <View className="flex-row gap-4 mb-6">
                    <View className="bg-surface-container-low px-4 py-2 rounded-xl items-center">
                      <Text className="font-bold text-primary">{recipeModal.calories}</Text>
                      <Text className="text-[10px] text-outline uppercase">kcal</Text>
                    </View>
                    <View className="bg-surface-container-low px-4 py-2 rounded-xl items-center">
                      <Text className="font-bold text-primary">{recipeModal.protein}g</Text>
                      <Text className="text-[10px] text-outline uppercase">protein</Text>
                    </View>
                    <View className="bg-surface-container-low px-4 py-2 rounded-xl items-center">
                      <Text className="font-bold text-primary">{recipeModal.prepTime}</Text>
                      <Text className="text-[10px] text-outline uppercase">prep</Text>
                    </View>
                  </View>

                  <Text className="font-headline font-bold text-lg mb-3">Ingredients</Text>
                  {recipeModal.ingredients.map((ing: string, i: number) => (
                    <Text key={i} className="text-on-surface-variant mb-1">• {ing}</Text>
                  ))}

                  <Text className="font-headline font-bold text-lg mt-6 mb-3">Steps</Text>
                  {recipeModal.steps.map((step: string, i: number) => (
                    <View key={i} className="flex-row mb-3 gap-3">
                      <View className="w-6 h-6 rounded-full bg-primary items-center justify-center shrink-0">
                        <Text className="text-white text-xs font-bold">{i + 1}</Text>
                      </View>
                      <Text className="text-on-surface-variant flex-1">{step}</Text>
                    </View>
                  ))}

                  <TouchableOpacity
                    onPress={() => {
                      handlePrepareMeal(recipeModal.calories, recipeModal.name);
                      setRecipeModal(null);
                    }}
                    className="bg-primary py-4 rounded-full items-center mt-6"
                  >
                    <Text className="text-white font-bold">✅ Log This Meal ({recipeModal.calories} kcal)</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
            <TouchableOpacity onPress={() => setRecipeModal(null)} className="py-4 items-center mt-2">
              <Text className="text-on-surface-variant font-bold">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
