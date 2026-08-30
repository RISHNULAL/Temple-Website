import { supabase } from '../lib/supabase';

export interface ExpenseEntryDb {
  id: string;
  expense_name: string;
  category: string;
  amount: number;
  expense_date: string;
  description: string;
  bill_path: string | null;
  created_by: string | null;
  created_at: string;
}

export async function fetchExpenseEntries(): Promise<ExpenseEntryDb[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('temple_expenses')
    .select('*')
    .order('expense_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createExpenseEntry(
  entry: Omit<ExpenseEntryDb, 'id' | 'created_by' | 'created_at'>
): Promise<ExpenseEntryDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('temple_expenses')
    .insert([{
      ...entry,
      created_by: user?.id || null
    }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadExpenseBill(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('expense-bills')
    .upload(filePath, file);

  if (error) throw error;
  return filePath;
}

export async function getExpenseBillUrl(storagePath: string): Promise<string> {
  if (!supabase) return '';
  const { data, error } = await supabase.storage
    .from('expense-bills')
    .createSignedUrl(storagePath, 3600);
  if (error) throw error;
  return data.signedUrl;
}
