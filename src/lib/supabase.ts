import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const isValid = url && key && url !== 'YOUR_SUPABASE_URL' && key !== 'YOUR_SUPABASE_PUBLIC_KEY';
export const supabase = isValid ? createClient(url, key) : null;
export const mapsUrl = (import.meta.env.VITE_GOOGLE_MAPS_URL as string | undefined) || 'https://www.google.com/maps/search/?api=1&query=Narayathiri+Sree+Bagavathi+Temple+Kodikuthiparamba';
