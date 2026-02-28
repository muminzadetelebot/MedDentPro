/**
 * storage.js — thin facade
 *
 * All domain logic now lives in src/api/*.api.js
 * This file re-exports from those modules for backward compatibility
 * and also keeps the Supabase-backed appointments functions.
 */
export {
  generateCardNumber,
  getPatients,
  getPatientsForSession,
  getPatientById,
  createPatient,
  updatePatient,
  softDeletePatient,
} from '../api/patients.api';

export {
  getVisitsByPatient,
  createVisit,
  updateVisit,
  deleteVisit,
} from '../api/visits.api';

export {
  getTreatmentPlanByPatient,
  createTreatmentPlanItem,
  updateTreatmentPlanItem,
  deleteTreatmentPlanItem,
} from '../api/treatment.api';

export {
  getQueueToday,
  addQueueEntry,
  updateQueueEntry as updateQueueEntryDb,
  deleteQueueEntry as deleteQueueEntryDb,
} from '../api/queue.api';

import { getSupabaseClient } from './supabase';

// Lazy alias — kept for the appointments functions below
const sb = () => getSupabaseClient();

// ── Appointments (Supabase) ──────────────────────────────────────

/**
 * Fetch all appointments — stored in visits table with is_appointment=true,
 * or fallback: a dedicated 'appointments' table if it exists.
 * We use a separate 'appointments' table (columns: id, patient_id, patient_name,
 * doctor, date, time, duration, cabinet, comment, status, created_at).
 */
export async function getAppointments() {
  const { data, error } = await sb()
    .from('appointments')
    .select('*')
    .order('date', { ascending: true });

  if (error) {
    console.error('getAppointments error:', error);
    return [];
  }
  // Normalise to camelCase for the calendar UI
  return (data || []).map(a => ({
    id: a.id,
    patientId: a.patient_id || '',
    patientName: a.patient_name || '',
    doctor: a.doctor || '',
    date: a.date || '',
    time: a.time || '09:00',
    duration: a.duration || 30,
    cabinet: a.cabinet || '',
    comment: a.comment || '',
    status: a.status || 'booked',
  }));
}

export async function upsertAppointment(appt) {
  const row = {
    patient_id: appt.patientId || null,
    patient_name: appt.patientName || '',
    doctor: appt.doctor || '',
    date: appt.date,
    time: appt.time,
    duration: appt.duration || 30,
    cabinet: appt.cabinet || '',
    comment: appt.comment || '',
    status: appt.status || 'booked',
  };

  // Try update first; if not found, insert
  const { data: existing } = await sb()
    .from('appointments')
    .select('id')
    .eq('id', appt.id)
    .maybeSingle();

  if (existing) {
    const { data, error } = await sb()
      .from('appointments')
      .update(row)
      .eq('id', appt.id)
      .select()
      .single();
    if (error) console.error('upsertAppointment update error:', error);
    return data;
  } else {
    const { data, error } = await sb()
      .from('appointments')
      .insert([{ ...row, id: appt.id }])
      .select()
      .single();
    if (error) console.error('upsertAppointment insert error:', error);
    return data;
  }
}

export async function deleteAppointment(id) {
  const { error } = await sb()
    .from('appointments')
    .delete()
    .eq('id', id);
  if (error) console.error('deleteAppointment error:', error);
  return !error;
}

// ── Queue (localStorage — unchanged) ─────────────────────────────
const QUEUE_KEY = 'dental_clinic_queue';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function getQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveQueue(queue) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function getTodayQueue() {
  const today = todayStr();
  return getQueue().filter(q => q.date === today);
}

export function nextQueueNumber() {
  const today = getTodayQueue();
  if (today.length === 0) return 1;
  return Math.max(...today.map(q => q.queueNumber)) + 1;
}

export function addToQueue(phone, patientId, patientName) {
  const all = getQueue();
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    queueNumber: nextQueueNumber(),
    phone: phone || '',
    patientId: patientId || null,
    patientName: patientName || null,
    isNewPatient: !patientId,
    status: 'waiting',
    date: todayStr(),
    createdAt: new Date().toISOString(),
  };
  all.push(entry);
  saveQueue(all);
  return entry;
}

export function updateQueueEntry(id, patch) {
  const all = getQueue();
  const idx = all.findIndex(q => q.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...patch };
    saveQueue(all);
    return all[idx];
  }
  return null;
}

export function deleteQueueEntry(id) {
  saveQueue(getQueue().filter(q => q.id !== id));
}
