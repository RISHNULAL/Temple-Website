import { supabase } from '../lib/supabase';

export interface CalendarEventDb {
  id: string;
  event_date: string; // YYYY-MM-DD format
  title: string;
  title_ml: string | null;
  event_time: string | null;
  description: string | null;
  event_type: string;
  created_at: string;
  updated_at: string;
}

export async function fetchCalendarEvents(): Promise<CalendarEventDb[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('calendar_events')
    .select('*')
    .order('event_date', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createCalendarEvent(
  event: Omit<CalendarEventDb, 'id' | 'created_at' | 'updated_at'>
): Promise<CalendarEventDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('calendar_events')
    .insert([event])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCalendarEvent(
  id: string,
  updates: Partial<Omit<CalendarEventDb, 'id' | 'created_at' | 'updated_at'>>
): Promise<CalendarEventDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('calendar_events')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCalendarEvent(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { error } = await supabase
    .from('calendar_events')
    .delete()
    .eq('id', id);
  if (error) throw error;
}
