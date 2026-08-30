import { supabase } from '../lib/supabase';

export interface ProgramDb {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface VazhipaduDb {
  id: string;
  program_id: string;
  name: string;
  name_ml: string;
  description: string | null;
  amount: number;
  is_active: boolean;
}

export async function fetchPrograms(all = false): Promise<ProgramDb[]> {
  if (!supabase) return [];
  let query = supabase.from('programs').select('*');
  if (!all) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query.order('name');
  if (error) throw error;
  return data || [];
}

export async function fetchVazhipadus(all = false): Promise<VazhipaduDb[]> {
  if (!supabase) return [];
  let query = supabase.from('vazhipadus').select('*');
  if (!all) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query.order('name');
  if (error) throw error;
  return data || [];
}

export async function updateVazhipadu(id: string, updates: Partial<Omit<VazhipaduDb, 'id'>>): Promise<VazhipaduDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('vazhipadus')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProgramStatus(id: string, isActive: boolean): Promise<ProgramDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('programs')
    .update({ is_active: isActive })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}
