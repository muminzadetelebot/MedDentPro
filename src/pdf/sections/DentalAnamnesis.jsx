/**
 * sections/DentalAnamnesis.jsx
 * Dental anamnesis: complaint reason, pain, previous treatment.
 */
import { View, Text } from '@react-pdf/renderer';
import { S } from '../styles.js';

function fmt(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('ru-RU'); } catch { return iso || '—'; }
}

function FlagItem({ checked, label }) {
  return (
    <View style={S.flagItem}>
      <View style={checked ? S.flagBoxChecked : S.flagBox} />
      <Text style={S.flagLabel}>{label}</Text>
    </View>
  );
}

export function DentalAnamnesis({ patient }) {
  const p = patient || {};

  return (
    <View style={S.section}>
      <Text style={S.sectionTitle}>3. Стоматологический анамнез</Text>

      <View style={S.infoCellFull}>
        <Text style={S.infoLabel}>Причина обращения</Text>
        <Text style={S.infoValue}>{p.visit_reason || '—'}</Text>
      </View>

      <View style={[S.infoGrid, { marginTop: 4 }]}>
        <View style={S.infoCell}>
          <Text style={S.infoLabel}>Продолжительность жалоб</Text>
          <Text style={S.infoValue}>{p.duration || '—'}</Text>
        </View>
        <View style={S.infoCell}>
          <Text style={S.infoLabel}>Последнее посещение стоматолога</Text>
          <Text style={S.infoValue}>{fmt(p.last_visit)}</Text>
        </View>
      </View>

      <Text style={[S.infoLabel, { marginTop: 5, marginBottom: 3 }]}>Боль</Text>
      <View style={S.flagRow}>
        <FlagItem checked={!p.pain_yes} label="Нет боли" />
        <FlagItem checked={!!p.pain_yes} label="Есть боль" />
        {p.pain_yes && <FlagItem checked={!!p.pain_severe} label="Сильная" />}
        {p.pain_yes && <FlagItem checked={!!p.pain_on_bite} label="При накусывании" />}
      </View>

      <Text style={[S.infoLabel, { marginTop: 5, marginBottom: 3 }]}>Предыдущее лечение</Text>
      <View style={S.flagRow}>
        <FlagItem checked={!!p.treatment_regular} label="Регулярное" />
        <FlagItem checked={!!p.treatment_rare}    label="Нерегулярное" />
        <FlagItem checked={!!p.treatment_never}   label="Не лечился" />
      </View>
    </View>
  );
}
