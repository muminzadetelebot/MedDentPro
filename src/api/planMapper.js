/**
 * planMapper.js
 * Single authoritative mapper: camelCase UI form → snake_case DB row.
 * ALL createTreatmentPlanItem calls MUST use mapPlanToDB().
 */

export function mapPlanToDB(p) {
  return {
    patient_id:     p.patientId     || p.patient_id     || null,
    tooth:          p.tooth         || '',
    icd_code:       p.icdCode       || p.icd_code       || '',
    icd_desc:       p.icdDesc       || p.icd_desc       || '',
    specialty:      p.specialty     || 'therapy',
    services:       Array.isArray(p.services) ? p.services : [],
    priority:       p.priority      || 'planned',
    estimated_cost: p.estimatedCost !== undefined && p.estimatedCost !== '' && p.estimatedCost !== null
                      ? parseFloat(p.estimatedCost) : null,
    comment:        p.comment       || '',
    status:         'planned',
    plan_id:        p.planId        || p.plan_id        || null,
  };
}

/**
 * Normalise a DB treatment_plans row back to camelCase for UI.
 */
export function mapPlanFromDB(row) {
  if (!row) return null;
  return {
    id:            row.id,
    patientId:     row.patient_id,
    tooth:         row.tooth         || '',
    icdCode:       row.icd_code      || '',
    icdDesc:       row.icd_desc      || '',
    specialty:     row.specialty     || 'therapy',
    services:      Array.isArray(row.services) ? row.services : [],
    priority:      row.priority      || 'planned',
    estimatedCost: row.estimated_cost ?? '',
    comment:       row.comment       || '',
    status:        row.status        || 'planned',
    planId:        row.plan_id       || '',
    createdAt:     row.created_at    || '',
  };
}
