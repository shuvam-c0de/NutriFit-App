const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || 'AIzaSyA3c0E_lAc8eXYXxfDR31MMnFUZM9EmrEY';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${GEMINI_API_KEY}`;

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

export async function askGemini(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    console.warn('Gemini API key is missing or default.');
    return '';
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini Error Details:', errText);
      throw new Error(`Gemini API error: ${response.status} - ${errText}`);
    }

    const data: GeminiResponse = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
  } catch (err: any) {
    console.warn('Gemini API exception:', err.message);
    return '';
  }
}

export async function generateRecipe(preferences: {
  mealType: string;
  calorieTarget: number;
  dietary?: string;
}): Promise<{
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: string;
  ingredients: string[];
  steps: string[];
}> {
  const prompt = `Generate a healthy ${preferences.mealType} recipe.
Target: ~${preferences.calorieTarget} calories.
${preferences.dietary ? `Dietary preference: ${preferences.dietary}.` : ''}

Respond in STRICT JSON format only, no markdown, no backticks:
{
  "name": "Recipe Name",
  "description": "One-sentence description",
  "calories": 450,
  "protein": 30,
  "carbs": 40,
  "fat": 15,
  "prepTime": "15 min",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "steps": ["Step 1 instruction", "Step 2 instruction"]
}`;

  const text = await askGemini(prompt);
  try {
    // Strip any markdown code fences if present
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      name: 'Custom Wellness Bowl',
      description: 'A balanced bowl with fresh seasonal ingredients.',
      calories: preferences.calorieTarget,
      protein: 35,
      carbs: 45,
      fat: 18,
      prepTime: '20 min',
      ingredients: ['Quinoa', 'Grilled chicken', 'Avocado', 'Cherry tomatoes', 'Lemon dressing'],
      steps: ['Cook quinoa according to package.', 'Grill chicken until done.', 'Assemble bowl and drizzle dressing.'],
    };
  }
}

export async function generateCoachingTip(context: {
  caloriesConsumed: number;
  calorieGoal: number;
  hydrationMl: number;
  hydrationGoal: number;
}): Promise<string> {
  const calPercent = Math.round((context.caloriesConsumed / context.calorieGoal) * 100);
  const hydPercent = Math.round((context.hydrationMl / context.hydrationGoal) * 100);

  const prompt = `You are an elite wellness coach. The user has eaten ${context.caloriesConsumed} of ${context.calorieGoal} kcal today (${calPercent}%) and drunk ${context.hydrationMl}ml of ${context.hydrationGoal}ml water (${hydPercent}%).

Give a SHORT, motivational coaching tip (2-3 sentences max). Be specific and actionable. Don't use bullet points or headers.`;

  const tip = await askGemini(prompt);
  return tip || `You're at ${calPercent}% of your calorie goal. Stay consistent and keep hydrating!`;
}

export async function generateWorkoutPlan(focus: string): Promise<{
  name: string;
  duration: string;
  exercises: Array<{ name: string; reps: string; }>;
}> {
  const prompt = `Generate a quick no-equipment ${focus} workout.

Respond in STRICT JSON format only, no markdown, no backticks:
{
  "name": "Workout Name",
  "duration": "15 min",
  "exercises": [
    {"name": "Exercise 1", "reps": "3 x 12"},
    {"name": "Exercise 2", "reps": "3 x 15"}
  ]
}`;

  const text = await askGemini(prompt);
  try {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      name: `${focus} Blast`,
      duration: '15 min',
      exercises: [
        { name: 'Push-ups', reps: '3 x 15' },
        { name: 'Bodyweight Squats', reps: '3 x 20' },
        { name: 'Plank Hold', reps: '3 x 45s' },
      ],
    };
  }
}
