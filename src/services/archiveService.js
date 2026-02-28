/**
 * services/archiveService.js
 * Medical PDF generation service.
 *
 * Architecture: Component → archiveService → Supabase
 *
 * Responsibilities:
 *   1. Fetch complete patient data (joins: visits, treatment_plans, odontogram, xrays)
 *   2. Generate a PDF blob via @react-pdf/renderer
 *   3. Trigger browser download — no Storage upload, no versioning, no patient_archives table
 *
 * Financial data (paid, payment_form, price) is never fetched or included.
 */
import { getSupabaseClient } from '../utils/supabase';
import { safeQuery }         from '../lib/safeQuery.js';
import { generateMedicalPdf } from '../pdf/generateMedicalPdf.js';

const sb = () => getSupabaseClient();

// ─── 1. Data fetching ────────────────────────────────────────────────────────

/**
 * Load full patient record with all medical sub-tables.
 * Financial columns (paid, payment_form, price) are deliberately omitted.
 *
 * @param {string} patientId
 * @returns {Promise<{ data: object|null, error: object|null }>}
 */
export async function fetchPatientFullData(patientId) {
  return safeQuery('fetchPatientFullData', () =>
    sb()
      .from('patients')
      .select(`
        *,
        medical_history (
          id,
          diseases, allergies, medications,
          past_operations, infections,
          notes
        ),
        visits (
          id,
          date,
          created_at,
          doctor,
          specialty,
          complaints,
          manipulations,
          materials,
          anes_type,
          anes_drug,
          anes_dose,
          anes_reaction,
          result,
          treatment_plans (
            id,
            tooth_number,
            icd_code,
            specialty,
            treatment,
            priority
          ),
          specialized_records (
            id,
            record_type,
            notes,
            created_at
          )
        ),
        odontogram (
          id,
          tooth_number,
          mark,
          notes
        ),
        xrays (
          id,
          xray_type,
          taken_at,
          result,
          notes
        )
      `)
      .eq('id', patientId)
      .single()
  );
}

// ─── 2. Browser download helper ──────────────────────────────────────────────

/**
 * Trigger a browser download for a PDF Blob.
 *
 * @param {Blob}   blob
 * @param {string} filename
 */
export function downloadMedicalPdf(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ─── 3. Orchestrator ─────────────────────────────────────────────────────────

/**
 * Full pipeline: fetch patient data → generate PDF blob → download.
 * No Storage upload. No versioning. No patient_archives table.
 *
 * @param {string} patientId
 * @param {string} [doctorName]  Name of the doctor triggering the PDF
 * @returns {Promise<{ ok: boolean, error: string|null }>}
 */
export async function generateAndDownloadMedicalPdf(patientId, doctorName) {
  // Step 1: Fetch full patient data
  const { data: patientData, error: fetchError } = await fetchPatientFullData(patientId);
  if (fetchError || !patientData) {
    console.error('[generateAndDownloadMedicalPdf] Fetch error:', fetchError?.message);
    return { ok: false, error: 'Не удалось загрузить данные пациента' };
  }

  // Step 2: Generate PDF blob
  let blob;
  try {
    blob = await generateMedicalPdf(patientData, doctorName, new Date().toISOString());
  } catch (genErr) {
    console.error('[generateAndDownloadMedicalPdf] PDF generation error:', genErr);
    return { ok: false, error: 'Ошибка генерации PDF' };
  }

  // Step 3: Trigger download
  const safeName = (patientData.full_name || 'patient').replace(/\s+/g, '_');
  const dateStr  = new Date().toISOString().slice(0, 10);
  downloadMedicalPdf(blob, `medical_card_${safeName}_${dateStr}.pdf`);

  return { ok: true, error: null };
}
