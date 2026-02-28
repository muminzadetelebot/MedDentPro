/**
 * queue.api.js
 * Supabase CRUD for the queue table.
 * Statuses: waiting | in_progress | done
 *
 * NOTE: patient_id is nullable — walk-in patients without a DB record
 * are fully supported. Never block insertion when patient_id is null.
 */
import { getSupabaseClient } from '../utils/supabase';

const sb = () => getSupabaseClient();

/** Fetch all queue entries created today. */
export async function getQueueToday() {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await sb()
    .from('queue')
    .select('*')
    .gte('created_at', today + 'T00:00:00')
    .lte('created_at', today + 'T23:59:59')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('getQueueToday error:', error.message, error.details, error.hint);
    return [];
  }
  return data || [];
}

/**
 * Add a patient or walk-in to the queue.
 * patient_id may be null — that is valid and allowed by the DB schema.
 * @param {string} name       — display name (patient name or phone fallback)
 * @param {string} phone      — contact phone
 * @param {string|null} patientId — uuid from patients table, or null for walk-ins
 */
export async function addQueueEntry(name, phone, patientId) {
  const entry = {
    name:       (name  || '').trim() || phone || 'Пациент',
    phone:      (phone || '').trim(),
    // Explicitly set null rather than undefined so Supabase accepts it
    patient_id: patientId || null,
    status:     'waiting',
  };

  const { data, error } = await sb()
    .from('queue')
    .insert([entry])
    .select()
    .single();

  if (error) {
    console.error('addQueueEntry error:', error.message, error.details, error.hint);
    return null;
  }
  return data;
}

/**
 * Update queue entry status or any field.
 * Valid statuses: waiting | in_progress | done
 */
export async function updateQueueEntry(id, patch) {
  const { data, error } = await sb()
    .from('queue')
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('updateQueueEntry error:', error.message, error.details, error.hint);
    return null;
  }
  return data;
}

/** Delete a queue entry by id. */
export async function deleteQueueEntry(id) {
  const { error } = await sb().from('queue').delete().eq('id', id);
  if (error) {
    console.error('deleteQueueEntry error:', error.message, error.details, error.hint);
    return false;
  }
  return true;
}
