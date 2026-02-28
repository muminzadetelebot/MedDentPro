/**
 * patients.api.js
 * Supabase CRUD for the patients table.
 */
import { getSupabaseClient } from '../utils/supabase';

const sb = () => getSupabaseClient();

/** Generate next card number (CL-000001 …). */
export async function generateCardNumber() {
  const { data, error } = await sb()
    .from('patients')
    .select('card_number')
    .not('card_number', 'is', null);

  if (error) {
    console.error('generateCardNumber:', error);
    return 'CL-' + String(Date.now()).slice(-6).padStart(6, '0');
  }
  let max = 0;
  for (const row of data || []) {
    if (row.card_number) {
      const n = parseInt(row.card_number.replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    }
  }
  return 'CL-' + String(max + 1).padStart(6, '0');
}

/** Fetch all non-deleted patients. */
export async function getPatients() {
  const { data, error } = await sb()
    .from('patients')
    .select('*')
    .eq('is_deleted', false)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getPatients error:', error.message, error.details, error.hint);
    return [];
  }
  return data || [];
}

/** Fetch patients visible to a session user. */
export async function getPatientsForSession(session) {
  if (!session) return getPatients();

  let q = sb()
    .from('patients')
    .select('*')
    .eq('is_deleted', false)
    .order('created_at', { ascending: false });

  if (session.role !== 'superadmin') {
    // Only filter by clinic_id when we have a real value — avoids 400 errors
    const cid = session.clinicId;
    if (cid && cid !== 'undefined' && cid !== 'null') {
      q = q.eq('clinic_id', cid);
    }
  }
  if (session.role === 'doctor' && session.id) {
    q = q.eq('doctor_id', String(session.id));
  }

  const { data, error } = await q;
  if (error) {
    console.error('getPatientsForSession error:', error.message, error.details, error.hint);
    return [];
  }
  return data || [];
}

/** Fetch a single patient by id. */
export async function getPatientById(id) {
  if (!id) return null;
  const { data, error } = await sb()
    .from('patients')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('getPatientById error:', error.message, error.details, error.hint);
    return null;
  }
  return data;
}

/** Insert a new patient. Returns created row or null. */
export async function createPatient(patientData) {
  const { data, error } = await sb()
    .from('patients')
    .insert([{ ...patientData, is_deleted: false }])
    .select()
    .single();

  if (error) {
    console.error('createPatient error:', error.message, error.details, error.hint);
    return null;
  }
  return data;
}

/** Update patient fields. Returns updated row or null. */
export async function updatePatient(id, fields) {
  const { data, error } = await sb()
    .from('patients')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('updatePatient error:', error.message, error.details, error.hint);
    return null;
  }
  return data;
}

/** Soft-delete a patient. */
export async function softDeletePatient(id) {
  const { error } = await sb()
    .from('patients')
    .update({ is_deleted: true, deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) { console.error('softDeletePatient:', error); return false; }
  return true;
}
