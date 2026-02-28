/**
 * visits.api.js
 * Supabase CRUD for the visits table.
 * Uses mapVisitToDB / mapVisitFromDB for all conversions.
 */
import { getSupabaseClient } from '../utils/supabase';
import { mapVisitToDB, mapVisitFromDB } from './visitMapper';

const sb = () => getSupabaseClient();

/** Fetch all visits for a patient, newest first. */
export async function getVisitsByPatient(patientId) {
  const { data, error } = await sb()
    .from('visits')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getVisitsByPatient error:', error.message, error.details, error.hint);
    return [];
  }
  return (data || []).map(mapVisitFromDB);
}

/**
 * Insert a new visit.
 * @param {object} formData — camelCase form object OR already-mapped snake_case object.
 * Pass `{ _alreadyMapped: true }` to skip mapper (for backward compat with VisitLog).
 */
export async function createVisit(formData) {
  // If caller already mapped to snake_case (has patient_id), skip mapper
  const row = formData.patient_id !== undefined
    ? formData
    : mapVisitToDB(formData);

  const { data, error } = await sb()
    .from('visits')
    .insert([row])
    .select()
    .single();

  if (error) {
    console.error('createVisit error:', error.message, error.details, error.hint);
    return null;
  }
  return mapVisitFromDB(data);
}

/** Update a visit. fields can be camelCase (auto-mapped) or snake_case. */
export async function updateVisit(id, fields) {
  const row = fields.patient_id !== undefined ? fields : mapVisitToDB(fields);
  const { data, error } = await sb()
    .from('visits')
    .update(row)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('updateVisit error:', error.message, error.details, error.hint);
    return null;
  }
  return mapVisitFromDB(data);
}

/** Delete a visit by id. */
export async function deleteVisit(id) {
  const { error } = await sb().from('visits').delete().eq('id', id);
  if (error) {
    console.error('deleteVisit error:', error.message, error.details, error.hint);
    return false;
  }
  return true;
}

/**
 * Fetch visits for finance report — date range, selected columns only.
 */
export async function getVisitsForFinance(dateFrom, dateTo) {
  const { data, error } = await sb()
    .from('visits')
    .select('paid, doctor, created_at, date, payment_form')
    .gte('date', dateFrom)
    .lte('date', dateTo)
    .order('date', { ascending: true });

  if (error) {
    console.error('getVisitsForFinance error:', error.message, error.details, error.hint);
    return [];
  }
  return data || [];
}
