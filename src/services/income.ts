import { supabase } from '../lib/supabase';

export interface IncomeEntryDb {
  id: string;
  type: 'varavu';
  title: string;
  category: string;
  amount: number;
  entry_date: string;
  notes: string | null;
  created_at: string;
}

export type CreateIncomeInput = Omit<IncomeEntryDb, 'id' | 'type' | 'created_at'>;

export async function fetchIncomeEntries(): Promise<IncomeEntryDb[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('finance_records')
    .select('id, type, title, category, amount, entry_date, notes, created_at')
    .eq('type', 'varavu')
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[income] fetchIncomeEntries failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
  return (data as IncomeEntryDb[]) || [];
}

export async function createIncomeEntry(entry: CreateIncomeInput): Promise<IncomeEntryDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('finance_records')
    .insert([
      {
        type: 'varavu',
        title: entry.title,
        category: entry.category,
        amount: entry.amount,
        entry_date: entry.entry_date,
        notes: entry.notes
      }
    ])
    .select('id, type, title, category, amount, entry_date, notes, created_at')
    .single();
  if (error) {
    console.error('[income] createIncomeEntry failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
  return data as IncomeEntryDb;
}

export async function updateIncomeEntry(id: string, entry: CreateIncomeInput): Promise<IncomeEntryDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('finance_records')
    .update({
      title: entry.title,
      category: entry.category,
      amount: entry.amount,
      entry_date: entry.entry_date,
      notes: entry.notes
    })
    .eq('id', id)
    .eq('type', 'varavu')
    .select('id, type, title, category, amount, entry_date, notes, created_at')
    .single();
  if (error) {
    console.error('[income] updateIncomeEntry failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
  return data as IncomeEntryDb;
}

export async function deleteIncomeEntry(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { error } = await supabase
    .from('finance_records')
    .delete()
    .eq('id', id)
    .eq('type', 'varavu');
  if (error) {
    console.error('[income] deleteIncomeEntry failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
}
