import { supabase } from '../lib/supabase';

export interface IncomeEntryDb {
  id: string;
  income_name: string;
  category: string;
  amount: number;
  income_date: string;
  description: string;
  receipt_path: string | null;
  created_by: string | null;
  created_at: string;
}

export async function fetchIncomeEntries(): Promise<IncomeEntryDb[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('temple_income')
    .select('*')
    .order('income_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createIncomeEntry(
  entry: Omit<IncomeEntryDb, 'id' | 'created_by' | 'created_at'>
): Promise<IncomeEntryDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('temple_income')
    .insert([{
      ...entry,
      created_by: user?.id || null
    }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadIncomeReceipt(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('income-receipts')
    .upload(filePath, file);

  if (error) throw error;
  return filePath;
}

export async function getIncomeReceiptUrl(storagePath: string): Promise<string> {
  if (!supabase) return '';
  const { data, error } = await supabase.storage
    .from('income-receipts')
    .createSignedUrl(storagePath, 3600);
  if (error) throw error;
  return data.signedUrl;
}
