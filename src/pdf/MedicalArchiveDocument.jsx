/**
 * MedicalArchiveDocument.jsx
 * Root @react-pdf/renderer Document for the patient medical archive.
 * Assembles all sections, adds fixed header + page-numbered footer.
 * Financial data is NOT included anywhere in this document.
 */
import { Document, Page, View, Text } from '@react-pdf/renderer';
import { S, PAGE } from './styles.js';
import { PdfHeader }         from './sections/Header.jsx';
import { GeneralInfo }       from './sections/GeneralInfo.jsx';
import { LifeAnamnesis }     from './sections/LifeAnamnesis.jsx';
import { DentalAnamnesis }   from './sections/DentalAnamnesis.jsx';
import { Examination }       from './sections/Examination.jsx';
import { OdontogramSection } from './sections/OdontogramSection.jsx';
import { VisitHistory }      from './sections/VisitHistory.jsx';
import { TreatmentPlans }    from './sections/TreatmentPlans.jsx';
import { LegalSection }      from './sections/LegalSection.jsx';

/**
 * @param {{ patientData: object, doctorName?: string, generatedAt?: string }} props
 *
 * patientData shape (from archiveService.fetchPatientFullData):
 * {
 *   ...patient fields,
 *   medical_history: {...},
 *   visits: [{ ...visit, treatment_plans: [...], specialized_records: [...] }],
 *   odontogram: { [toothNum]: { mark: string } },
 *   xrays: [...],
 * }
 */
export function MedicalArchiveDocument({ patientData, doctorName, generatedAt }) {
  const p    = patientData || {};
  const mh   = p.medical_history  || {};
  const visits = Array.isArray(p.visits) ? p.visits : [];

  // Gather treatment plans — prefer dedicated join, fallback to patient.treatmentPlan
  const treatmentPlans = (() => {
    const fromVisits = visits.flatMap(v => Array.isArray(v.treatment_plans) ? v.treatment_plans : []);
    if (fromVisits.length > 0) return fromVisits;
    if (Array.isArray(p.treatment_plans)) return p.treatment_plans;
    if (Array.isArray(p.treatmentPlan))   return p.treatmentPlan;
    return [];
  })();

  const cardNumber  = p.card_number  || p.cardNumber  || '';
  const createdAt   = p.created_at   || p.createdAt   || '';
  const nowIso      = generatedAt    || new Date().toISOString();
  const doctor      = doctorName     || p.doctor      || '';

  return (
    <Document
      title={`Медицинская карта — ${p.full_name || 'Пациент'}`}
      author="MedDent PRO"
      subject="Медицинская карта стоматологического больного. Форма №043/у"
      creator="MedDent PRO"
      producer="@react-pdf/renderer"
      language="ru"
    >
      <Page
        size={PAGE.size}
        style={S.page}
        wrap
      >
        {/* ── Fixed header — repeats on every page ─────────── */}
        <PdfHeader cardNumber={cardNumber} createdAt={createdAt} />

        {/* ── Fixed footer — page numbers ──────────────────── */}
        <View
          style={S.pageFooter}
          fixed
          render={({ pageNumber, totalPages }) => (
            <>
              <Text style={S.pageFooterText}>
                MedDent PRO — Медицинская карта №{cardNumber || '—'} — {p.full_name || ''}
              </Text>
              <Text style={S.pageFooterText}>
                Стр. {pageNumber} / {totalPages}
              </Text>
            </>
          )}
        />

        {/* ── Content area — padded to avoid overlap with fixed header ── */}
        <View style={{ marginTop: 52 }}>

          {/* 1. General patient data */}
          <GeneralInfo patient={p} />

          {/* 2. Life anamnesis */}
          <LifeAnamnesis patient={p.medical_history ? p : { ...p, ...mh }} />

          {/* 3. Dental anamnesis */}
          <DentalAnamnesis patient={p} />

          {/* 4. Examination */}
          <Examination patient={p} />

          {/* 5. Odontogram */}
          <OdontogramSection patient={p} />

          {/* 6. Visit history — NO financial data */}
          <VisitHistory visits={visits} />

          {/* 8. Treatment plans — NO financial data */}
          <TreatmentPlans plans={treatmentPlans} />

          {/* 9. Legal / informed consent */}
          <LegalSection
            patient={p}
            doctor={doctor}
            generatedAt={nowIso}
          />

        </View>
      </Page>
    </Document>
  );
}
