/**
 * sections/VisitHistory.jsx
 * Full visit history — one card per visit showing date, doctor, complaints,
 * manipulations, materials, anesthesia, result.
 * Financial fields (paid, payment_form) are intentionally excluded.
 */
import { View, Text } from '@react-pdf/renderer';
import { S, C } from '../styles.js';

function fmt(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('ru-RU'); } catch { return iso || '—'; }
}

function LabelValue({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <View style={{ marginBottom: 3 }}>
      <Text style={S.visitRowLabel}>{label}</Text>
      <Text style={S.visitRowValue}>{String(value)}</Text>
    </View>
  );
}

function VisitCard({ visit, index }) {
  const v = visit || {};
  const manipStr = Array.isArray(v.manipulations)
    ? v.manipulations.map(m => (typeof m === 'string' ? m : (m.name || m.label || JSON.stringify(m)))).join(', ')
    : (v.manipulations ? String(v.manipulations) : null);

  const materialsStr = Array.isArray(v.materials)
    ? v.materials.map(m => (typeof m === 'string' ? m : (m.name || m.label || JSON.stringify(m)))).join(', ')
    : (v.materials ? String(v.materials) : null);

  const anesStr = v.anesType || v.anes_type
    ? `${v.anesType || v.anes_type}${v.anesDrug || v.anes_drug ? ' — ' + (v.anesDrug || v.anes_drug) : ''}${v.anesDose || v.anes_dose ? `, ${v.anesDose || v.anes_dose} мл` : ''}`
    : null;

  return (
    <View style={S.visitCard} wrap={false}>
      <View style={S.visitCardHeader}>
        <Text style={S.visitCardDate}>{fmt(v.date || v.created_at)}</Text>
        {v.doctor && <Text style={S.visitCardDoctor}>Врач: {v.doctor}</Text>}
        {v.specialty && (
          <Text style={S.visitCardSpec}>{v.specialty}</Text>
        )}
      </View>
      <View style={S.visitCardBody}>
        <LabelValue label="Жалобы" value={v.complaints} />
        <LabelValue label="Манипуляции" value={manipStr} />
        <LabelValue label="Материалы" value={materialsStr} />
        <LabelValue label="Анестезия" value={anesStr} />
        {v.anesReaction || v.anes_reaction ? (
          <LabelValue label="Реакция на анестезию" value={v.anesReaction || v.anes_reaction} />
        ) : null}
        <LabelValue label="Результат" value={v.result} />
      </View>
    </View>
  );
}

export function VisitHistory({ visits }) {
  const list = visits || [];

  return (
    <View style={S.sectionBreak} break>
      <Text style={S.sectionTitle}>6. История визитов ({list.length})</Text>
      {list.length === 0 ? (
        <Text style={[S.infoValue, { color: C.muted, fontStyle: 'italic' }]}>
          Визиты отсутствуют
        </Text>
      ) : (
        list.map((v, i) => <VisitCard key={v.id || i} visit={v} index={i + 1} />)
      )}
    </View>
  );
}
