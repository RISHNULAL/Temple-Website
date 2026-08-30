import { supabase } from '../lib/supabase';

export interface GalleryItemDb {
  id: string;
  title: string;
  description: string | null;
  media_type: 'photo' | 'video';
  storage_path: string; // This will store the public URL or the storage key
  published: boolean;
  created_at: string;
  updated_at: string;
}

export async function fetchGalleryItems(all = false): Promise<GalleryItemDb[]> {
  if (!supabase) return [];
  let query = supabase.from('gallery_items').select('*');
  if (!all) {
    query = query.eq('published', true);
  }
  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createGalleryItem(
  item: Omit<GalleryItemDb, 'id' | 'created_at' | 'updated_at'>
): Promise<GalleryItemDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('gallery_items')
    .insert([item])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadMedia(file: File): Promise<{ publicUrl: string; storagePath: string }> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('gallery')
    .upload(filePath, file);

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('gallery')
    .getPublicUrl(filePath);

  return { publicUrl, storagePath: filePath };
}

export async function deleteGalleryItem(id: string, storagePath?: string): Promise<void> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  // 1. Delete from database
  const { error: dbError } = await supabase
    .from('gallery_items')
    .delete()
    .eq('id', id);

  if (dbError) throw dbError;

  // 2. Delete from storage if storage path is provided (and is not a full URL to an external resource)
  if (storagePath && !storagePath.startsWith('http')) {
    await supabase.storage
      .from('gallery')
      .remove([storagePath]);
  }
}
