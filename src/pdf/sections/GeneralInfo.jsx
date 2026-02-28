/**
 * sections/GeneralInfo.jsx
 * Patient demographics block for the PDF.
 */
import { View, Text } from '@react-pdf/renderer';
import { S } from '../styles.js';

function fmt(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('ru-RU'); } catch { return iso || '—'; }
}

function InfoCell({ label, value, full }) {
  return (
    <View style={full ? S.infoCellFull : S.infoCell}>
      <Text style={S.infoLabel}>{label}</Text>
      <Text style={S.infoValue}>{value || '—'}</Text>
    </View>
  );
}

export function GeneralInfo({ patient }) {
  const p = patient || {};
  const gender = p.gender === 'M' ? 'Мужской' : p.gender === 'Z' ? 'Женский' : '—';

  return (
    <View style={S.section}>
      <Text style={S.sectionTitle}>1. Общие данные пациента</Text>
      <View style={S.infoGrid}>
        <InfoCell full label="ФИО пациента" value={p.full_name} />
        <InfoCell label="Дата рождения" value={fmt(p.birth_date)} />
        <InfoCell label="Пол" value={gender} />
        <InfoCell label="Телефон" value={p.phone} />
        <InfoCell label="Паспорт / ID" value={p.passport_id} />
        <InfoCell label="Адрес" value={p.address} />
        <InfoCell label="Профессия" value={p.profession} />
        <InfoCell label="Номер карты" value={p.card_number} />
      </View>
    </View>
  );
}
