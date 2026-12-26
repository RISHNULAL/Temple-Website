import { supabase } from '../lib/supabase';
import { DEFAULT_EVENT_TYPE, normalizeEventType } from './financeEvents';

export interface ExpenseEntryDb {
  id: string;
  type: 'chelavu';
  title: string;
  category: string;
  event_type: string;
  amount: number;
  entry_date: string;
  notes: string | null;
  created_at: string;
}

export type CreateExpenseInput = Omit<ExpenseEntryDb, 'id' | 'type' | 'created_at'>;

const EXPENSE_COLUMNS = 'id, type, title, category, event_type, amount, entry_date, notes, created_at';

export async function fetchExpenseEntries(): Promise<ExpenseEntryDb[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('finance_records')
    .select(EXPENSE_COLUMNS)
    .eq('type', 'chelavu')
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) {
    console.error('[expenses] fetchExpenseEntries failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
  return ((data as ExpenseEntryDb[]) || []).map(row => ({
    ...row,
    event_type: normalizeEventType(row.event_type)
  }));
}

export async function createExpenseEntry(entry: CreateExpenseInput): Promise<ExpenseEntryDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('finance_records')
    .insert([
      {
        type: 'chelavu',
        title: entry.title,
        category: entry.category,
        event_type: entry.event_type || DEFAULT_EVENT_TYPE,
        amount: entry.amount,
        entry_date: entry.entry_date,
        notes: entry.notes
      }
    ])
    .select(EXPENSE_COLUMNS)
    .single();
  if (error) {
    console.error('[expenses] createExpenseEntry failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
  const row = data as ExpenseEntryDb;
  return { ...row, event_type: normalizeEventType(row.event_type) };
}

export async function updateExpenseEntry(id: string, entry: CreateExpenseInput): Promise<ExpenseEntryDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('finance_records')
    .update({
      title: entry.title,
      category: entry.category,
      event_type: entry.event_type || DEFAULT_EVENT_TYPE,
      amount: entry.amount,
      entry_date: entry.entry_date,
      notes: entry.notes
    })
    .eq('id', id)
    .eq('type', 'chelavu')
    .select(EXPENSE_COLUMNS)
    .single();
  if (error) {
    console.error('[expenses] updateExpenseEntry failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
  const row = data as ExpenseEntryDb;
  return { ...row, event_type: normalizeEventType(row.event_type) };
}

export async function deleteExpenseEntry(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { error } = await supabase
    .from('finance_records')
    .delete()
    .eq('id', id)
    .eq('type', 'chelavu');
  if (error) {
    console.error('[expenses] deleteExpenseEntry failed:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    throw error;
  }
}
