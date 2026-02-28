/**
 * sections/LegalSection.jsx
 * Informed consent, doctor & patient signature blocks, stamp, generation date.
 */
import { View, Text } from '@react-pdf/renderer';
import { S, C } from '../styles.js';

function fmt(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('ru-RU'); } catch { return iso || '—'; }
}

const CONSENT_TEXT =
  'Я, нижеподписавшийся(-аяся), добровольно даю согласие на проведение медицинских ' +
  'вмешательств, в том числе хирургических операций, анестезии, диагностических и лечебных ' +
  'процедур. Я ознакомлен(-а) с характером заболевания, целями, методами лечения, связанным ' +
  'с ними риском, возможными альтернативами, последствиями отказа от лечения. Мне предоставлена ' +
  'возможность задать вопросы и получить исчерпывающие ответы. Настоящее согласие выдано ' +
  'добровольно, без принуждения.';

export function LegalSection({ patient, doctor, generatedAt }) {
  const p = patient || {};
  const fullName = p.full_name || '—';

  return (
    <View style={S.sectionBreak} break>
      <Text style={S.sectionTitle}>9. Информированное добровольное согласие</Text>

      {/* Consent text */}
      <View style={{ marginBottom: 10 }}>
        <Text style={[S.infoValue, { fontWeight: 400, lineHeight: 1.5, fontSize: 8 }]}>
          {CONSENT_TEXT}
        </Text>
      </View>

      {/* Patient identification */}
      <View style={[S.flagRow, { marginBottom: 8 }]}>
        <View style={[S.infoCell, { width: '60%' }]}>
          <Text style={S.infoLabel}>Пациент (ФИО)</Text>
          <Text style={S.infoValue}>{fullName}</Text>
        </View>
        <View style={[S.infoCell, { width: '40%' }]}>
          <Text style={S.infoLabel}>Дата рождения</Text>
          <Text style={S.infoValue}>{fmt(p.birth_date)}</Text>
        </View>
      </View>

      {/* Signature row */}
      <View style={S.signatureRow}>
        {/* Doctor signature */}
        <View style={S.signatureBlock}>
          <Text style={[S.infoLabel, { marginBottom: 4 }]}>Лечащий врач</Text>
          <View style={S.signatureLine} />
          <Text style={S.signatureLabel}>{doctor || '—'}</Text>
        </View>

        {/* Patient signature */}
        <View style={S.signatureBlock}>
          <Text style={[S.infoLabel, { marginBottom: 4 }]}>Подпись пациента</Text>
          <View style={S.signatureLine} />
          <Text style={S.signatureLabel}>{fullName}</Text>
        </View>

        {/* Stamp */}
        <View style={{ alignItems: 'center' }}>
          <Text style={[S.infoLabel, { marginBottom: 4 }]}>Печать</Text>
          <View style={S.stampCircle}>
            <Text style={S.stampText}>МП</Text>
          </View>
        </View>
      </View>

      {/* Footer: generation metadata */}
      <View style={{ marginTop: 16, paddingTop: 8, borderTopWidth: 0.5, borderTopColor: C.border }}>
        <View style={[S.flagRow, { justifyContent: 'space-between' }]}>
          <Text style={[S.infoLabel, { fontSize: 6 }]}>
            Дата формирования архива: {fmt(generatedAt || new Date().toISOString())}
          </Text>
          <Text style={[S.infoLabel, { fontSize: 6 }]}>
            Сформировано автоматически — MedDent PRO. Документ имеет юридическую силу при наличии подписей и печати.
          </Text>
        </View>
      </View>
    </View>
  );
}
