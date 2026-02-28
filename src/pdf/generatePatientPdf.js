/**
 * generatePatientPdf.js
 * Service: loads patient data from Supabase, builds HTML doc, opens print dialog.
 *
 * Architecture:
 *   Component → generatePatientPdf() → [patients/visits/plans API] → buildPatientHtml() → print window
 *
 * No direct Supabase calls here — all data fetched through api layer.
 */
import { getPatientById } from '../api/patients.api.js';
import { getVisitsByPatient } from '../api/visits.api.js';
import { getTreatmentPlanByPatient } from '../api/treatment.api.js';
import { buildPatientHtml } from './buildPatientHtml.js';

/**
 * Fetch all data for a patient and open a print-ready PDF window.
 *
 * @param {string} patientId  — UUID of the patient
 * @param {string} doctorName — name of the current session user
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function generatePatientPdf(patientId, doctorName) {
  if (!patientId) return { ok: false, error: 'patientId required' };

  // Load all data in parallel
  const [patient, visits, plans] = await Promise.all([
    getPatientById(patientId),
    getVisitsByPatient(patientId),
    getTreatmentPlanByPatient(patientId),
  ]);

  if (!patient) {
    return { ok: false, error: 'Пациент не найден' };
  }

  const html = buildPatientHtml({
    patient,
    visits: visits || [],
    plans:  plans  || [],
    doctorName: doctorName || '',
  });

  try {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      return { ok: false, error: 'Браузер заблокировал открытие окна. Разрешите всплывающие окна.' };
    }
    win.document.open();
    win.document.write(html);
    win.document.close();

    // Trigger print after images load
    win.onload = () => {
      setTimeout(() => {
        win.focus();
        win.print();
      }, 300);
    };

    return { ok: true };
  } catch (err) {
    console.error('[generatePatientPdf]', err);
    return { ok: false, error: err.message || 'Ошибка генерации PDF' };
  }
}

/**
 * Fetch all data and return the HTML string (for preview or upload).
 *
 * @param {string} patientId
 * @param {string} doctorName
 * @returns {Promise<{ ok: boolean, html?: string, error?: string }>}
 */
export async function buildPatientPdfHtml(patientId, doctorName) {
  if (!patientId) return { ok: false, error: 'patientId required' };

  const [patient, visits, plans] = await Promise.all([
    getPatientById(patientId),
    getVisitsByPatient(patientId),
    getTreatmentPlanByPatient(patientId),
  ]);

  if (!patient) return { ok: false, error: 'Пациент не найден' };

  const html = buildPatientHtml({
    patient,
    visits: visits || [],
    plans:  plans  || [],
    doctorName: doctorName || '',
  });

  return { ok: true, html };
}
