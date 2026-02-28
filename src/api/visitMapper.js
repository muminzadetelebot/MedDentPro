/**
 * visitMapper.js
 * Single authoritative mapper: camelCase UI form → snake_case DB row.
 * ALL createVisit / upsertVisit calls MUST use mapVisitToDB().
 */

export function mapVisitToDB(v) {
  return {
    patient_id:    v.patientId    || v.patient_id    || null,
    date:          v.date         || '',
    time:          v.time         || '',
    doctor:        v.doctor       || '',
    specialty:     v.specialty    || 'therapy',
    complaints:    v.complaints   || '',
    manipulations: Array.isArray(v.manipulations) ? v.manipulations : [],
    materials:     Array.isArray(v.materials)     ? v.materials     : [],
    paid:          v.paid !== undefined && v.paid !== '' && v.paid !== null
                     ? parseFloat(v.paid) : null,
    payment_form:  v.paymentForm  || v.payment_form  || 'cash',
    result:        v.result       || 'completed',
    anes_type:     v.anesType     || v.anes_type     || '',
    anes_drug:     v.anesDrug     || v.anes_drug     || '',
    anes_dose:     v.anesDose !== undefined && v.anesDose !== '' && v.anesDose !== null
                     ? parseFloat(v.anesDose) : null,
    anes_reaction: v.anesReaction || v.anes_reaction || '',
  };
}

/**
 * Normalise a DB visit row back to camelCase for UI consumption.
 */
export function mapVisitFromDB(row) {
  if (!row) return null;
  return {
    id:           row.id,
    patientId:    row.patient_id,
    date:         row.date         || '',
    time:         row.time         || '',
    doctor:       row.doctor       || '',
    specialty:    row.specialty    || 'therapy',
    complaints:   row.complaints   || '',
    manipulations: Array.isArray(row.manipulations) ? row.manipulations : [],
    materials:    Array.isArray(row.materials)     ? row.materials     : [],
    paid:         row.paid         ?? null,
    paymentForm:  row.payment_form || 'cash',
    result:       row.result       || 'completed',
    anesType:     row.anes_type    || '',
    anesDrug:     row.anes_drug    || '',
    anesDose:     row.anes_dose    ?? null,
    anesReaction: row.anes_reaction || '',
    createdAt:    row.created_at   || '',
  };
}
