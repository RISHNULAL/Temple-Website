import { supabase } from '../lib/supabase';

export interface BookingDb {
  id: string;
  booking_reference: string;
  devotee_name: string;
  nakshatra: string;
  phone: string;
  email: string;
  program_id: string;
  total_amount: number;
  payment_status: 'pending' | 'verified' | 'rejected';
  booking_status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  payment_proof_path: string | null;
  booking_date: string;
  booking_time: string;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  booking_items?: BookingItemDb[];
}

export interface BookingItemDb {
  id: string;
  booking_id: string;
  vazhipadu_id: string;
  quantity: number;
  unit_amount: number;
  total_amount: number;
  vazhipadus?: {
    id: string;
    name: string;
    name_ml: string;
  };
}

export type BookingInput = {
  programId: string;
  name: string;
  nakshatra: string;
  phone: string;
  email: string;
  bookingDate: string;
  bookingTime: string;
  paymentProofPath: string | null;
  items: { id: string; quantity: number; amount: number }[];
};

export async function createBooking(input: BookingInput) {
  if (!supabase) throw new Error('Online booking is not configured yet. Please contact the temple.');
  
  const total = input.items.reduce((sum, item) => sum + (item.amount * item.quantity), 0);
  
  const { data, error } = await supabase.rpc('create_booking_request', {
    p_program_id: input.programId,
    p_devotee_name: input.name,
    p_nakshatra: input.nakshatra,
    p_phone: input.phone,
    p_email: input.email,
    p_booking_date: input.bookingDate,
    p_booking_time: input.bookingTime,
    p_payment_proof_path: input.paymentProofPath,
    p_items: input.items.map(item => ({
      vazhipadu_id: item.id,
      quantity: item.quantity,
      amount: item.amount // this is expected by the RPC validation
    })),
    p_total: total
  });
  
  if (error) throw error;
  
  const result = Array.isArray(data) ? data[0] : data;
  return result as { reference: string };
}

export async function fetchBookings(): Promise<BookingDb[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      booking_items (
        id,
        booking_id,
        vazhipadu_id,
        quantity,
        unit_amount,
        total_amount,
        vazhipadus (
          id,
          name,
          name_ml
        )
      )
    `)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as any[]) || [];
}

export async function updateBookingStatus(
  id: string,
  updates: Partial<Pick<BookingDb, 'booking_status' | 'payment_status' | 'admin_note'>>
): Promise<BookingDb> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadPaymentProof(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase client is not initialized.');
  
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, file);

  if (error) throw error;
  return filePath;
}

export async function getPaymentProofUrl(storagePath: string): Promise<string> {
  if (!supabase) return '';
  const { data, error } = await supabase.storage
    .from('payment-proofs')
    .createSignedUrl(storagePath, 3600); // 1 hour expiry
  if (error) throw error;
  return data.signedUrl;
}
