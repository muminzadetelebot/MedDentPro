/**
 * treatment.api.js
 * Supabase CRUD for the treatment_plans table.
 * Uses mapPlanToDB / mapPlanFromDB for all conversions.
 */
import { getSupabaseClient } from '../utils/supabase';
import { mapPlanToDB, mapPlanFromDB } from './planMapper';

const sb = () => getSupabaseClient();

/** Fetch all treatment plan items for a patient. */
export async function getTreatmentPlanByPatient(patientId) {
  const { data, error } = await sb()
    .from('treatment_plans')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: true });

  if (error) { console.error('getTreatmentPlanByPatient:', error); return []; }
  return (data || []).map(mapPlanFromDB);
}

/**
 * Insert a new treatment plan item.
 * @param {object} formData — camelCase form object.
 */
export async function createTreatmentPlanItem(formData) {
  // If already snake_case (has patient_id), pass through; otherwise map.
  const row = formData.patient_id !== undefined ? formData : mapPlanToDB(formData);

  const { data, error } = await sb()
    .from('treatment_plans')
    .insert([row])
    .select()
    .single();

  if (error) { console.error('createTreatmentPlanItem:', error); return null; }
  return mapPlanFromDB(data);
}

/** Update a treatment plan item. */
export async function updateTreatmentPlanItem(id, fields) {
  const { data, error } = await sb()
    .from('treatment_plans')
    .update(fields)
    .eq('id', id)
    .select()
    .single();

  if (error) { console.error('updateTreatmentPlanItem:', error); return null; }
  return mapPlanFromDB(data);
}

/** Delete a treatment plan item. */
export async function deleteTreatmentPlanItem(id) {
  const { error } = await sb().from('treatment_plans').delete().eq('id', id);
  if (error) { console.error('deleteTreatmentPlanItem:', error); return false; }
  return true;
}
