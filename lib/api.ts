import { supabase } from './supabase';

// Mock fallback data in case database tables aren't set up yet
const MOCK_PROFILE = {
  calorie_goal: 2000,
  protein_goal: 150,
  carbs_goal: 200,
  fat_goal: 65,
  hydration_goal: 3000,
  full_name: 'Vitality User',
};

const MOCK_LOG = {
  calories_consumed: 0,
  hydration_ml: 0,
};

export async function getProfile() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return MOCK_PROFILE;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('Error fetching profile, using mock:', err);
    return MOCK_PROFILE;
  }
}

export async function getTodayLog() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return MOCK_LOG;

    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle();

    if (!data && !error) {
      const { data: newLog, error: insertError } = await supabase
        .from('daily_logs')
        .insert([{ user_id: user.id, date: today, calories_consumed: 0, hydration_ml: 0 }])
        .select()
        .single();
      
      if (insertError) throw insertError;
      return newLog;
    }
    
    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('Error fetching daily log, using mock:', err);
    return MOCK_LOG;
  }
}

export async function updateTodayLog(updates: { calories_consumed?: number; hydration_ml?: number }) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ...MOCK_LOG, ...updates };

    const todayLog = await getTodayLog();
    if (!todayLog.id) return { ...todayLog, ...updates }; // It's mock data

    const { data, error } = await supabase
      .from('daily_logs')
      .update(updates)
      .eq('id', todayLog.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('Error updating log:', err);
    return { ...MOCK_LOG, ...updates };
  }
}
