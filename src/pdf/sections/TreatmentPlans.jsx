/**
 * sections/TreatmentPlans.jsx
 * Treatment plan table — tooth, ICD code, specialty, procedure, priority.
 * Financial fields (price, paid, payment_form) are intentionally excluded.
 */
import { View, Text } from '@react-pdf/renderer';
import { S, C } from '../styles.js';

const PRIORITY_LABEL = {
  urgent:  'Срочно',
  high:    'Высокий',
  medium:  'Средний',
  low:     'Низкий',
  planned: 'Плановый',
};

const PRIORITY_COLOR = {
  urgent:  C.danger,
  high:    '#D97706',
  medium:  C.primary,
  low:     C.muted,
  planned: C.muted,
};

function PriorityBadge({ priority }) {
  const label = PRIORITY_LABEL[priority] || priority || '—';
  const color = PRIORITY_COLOR[priority] || C.muted;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color, marginRight: 3 }} />
      <Text style={{ fontSize: 7, color }}>{label}</Text>
    </View>
  );
}

function PlanRow({ item, index, alt }) {
  const rowStyle = alt ? S.tableRowAlt : S.tableRow;
  const tooth = item.tooth_number || item.toothNumber || item.tooth || '';
  const icd   = item.icd_code    || item.icdCode    || '';
  const spec  = item.specialty   || '';
  const proc  = item.treatment   || item.procedure  || item.name || '—';
  const prio  = item.priority    || '';

  return (
    <View style={rowStyle} wrap={false}>
      <Text style={[S.tableCell, { width: '5%', textAlign: 'center' }]}>{index}</Text>
      <Text style={[S.tableCell, { width: '8%', textAlign: 'center' }]}>{tooth || '—'}</Text>
      <Text style={[S.tableCell, { width: '10%' }]}>{icd || '—'}</Text>
      <Text style={[S.tableCell, { width: '17%' }]}>{spec || '—'}</Text>
      <Text style={[S.tableCell, { width: '40%' }]}>{proc}</Text>
      <View style={[S.tableCellLast, { width: '20%', justifyContent: 'center' }]}>
        <PriorityBadge priority={prio} />
      </View>
    </View>
  );
}

export function TreatmentPlans({ plans }) {
  const list = Array.isArray(plans) ? plans : [];

  return (
    <View style={S.sectionBreak} break>
      <Text style={S.sectionTitle}>8. План лечения ({list.length})</Text>

      {list.length === 0 ? (
        <Text style={[S.infoValue, { color: C.muted, fontStyle: 'italic' }]}>
          План лечения не составлен
        </Text>
      ) : (
        <View style={S.table}>
          {/* Header */}
          <View style={S.tableHeaderRow} wrap={false}>
            <Text style={[S.tableHeaderCell, { width: '5%', textAlign: 'center' }]}>№</Text>
            <Text style={[S.tableHeaderCell, { width: '8%' }]}>Зуб</Text>
            <Text style={[S.tableHeaderCell, { width: '10%' }]}>МКБ</Text>
            <Text style={[S.tableHeaderCell, { width: '17%' }]}>Специальность</Text>
            <Text style={[S.tableHeaderCell, { width: '40%' }]}>Процедура</Text>
            <Text style={[S.tableHeaderCell, { width: '20%', borderRightWidth: 0 }]}>Приоритет</Text>
          </View>

          {list.map((item, i) => (
            <PlanRow
              key={item.id || i}
              item={item}
              index={i + 1}
              alt={i % 2 !== 0}
            />
          ))}
        </View>
      )}
    </View>
  );
}
