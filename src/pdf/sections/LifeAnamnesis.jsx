/**
 * sections/LifeAnamnesis.jsx
 * Life anamnesis: systemic diseases, allergies, medications.
 */
import { View, Text } from '@react-pdf/renderer';
import { S } from '../styles.js';

function FlagItem({ checked, label }) {
  return (
    <View style={S.flagItem}>
      <View style={checked ? S.flagBoxChecked : S.flagBox} />
      <Text style={S.flagLabel}>{label}</Text>
    </View>
  );
}

export function LifeAnamnesis({ patient }) {
  const p = patient || {};

  const diseases = [
    { key: 'anam_heart',     label: 'Болезни сердца' },
    { key: 'anam_diabetes',  label: 'Сахарный диабет' },
    { key: 'anam_asthma',    label: 'Бронхиальная астма' },
    { key: 'anam_blood',     label: 'Болезни крови' },
    { key: 'anam_epilepsy',  label: 'Эпилепсия' },
  ];

  const hasAlerts = diseases.some(d => p[d.key]);
  const allergyActive = p.allergy_yes;

  return (
    <View style={S.section}>
      <Text style={S.sectionTitle}>2. Анамнез жизни</Text>

      <Text style={[S.infoLabel, { marginBottom: 3 }]}>Сопутствующие заболевания</Text>
      <View style={S.flagRow}>
        {diseases.map(d => (
          <FlagItem key={d.key} checked={!!p[d.key]} label={d.label} />
        ))}
        {p.anam_other && (
          <FlagItem checked label={p.anam_other_text ? `Другое: ${p.anam_other_text}` : 'Другое'} />
        )}
      </View>

      {hasAlerts && (
        <View style={S.alertBox}>
          <Text style={S.alertText}>
            Внимание: у пациента выявлены сопутствующие заболевания. Необходима консультация перед инвазивными процедурами.
          </Text>
        </View>
      )}

      <View style={[S.infoGrid, { marginTop: 6 }]}>
        <View style={S.infoCell}>
          <Text style={S.infoLabel}>Аллергия</Text>
          <Text style={S.infoValue}>
            {allergyActive ? (p.allergy_text || 'Аллергия (не уточнена)') : 'Нет'}
          </Text>
        </View>
        <View style={S.infoCell}>
          <Text style={S.infoLabel}>Постоянные препараты</Text>
          <Text style={S.infoValue}>{p.permanent_meds || 'Нет'}</Text>
        </View>
        <View style={S.infoCell}>
          <Text style={S.infoLabel}>Перенесённые операции</Text>
          <Text style={S.infoValue}>{p.operations || '—'}</Text>
        </View>
        <View style={S.infoCell}>
          <Text style={S.infoLabel}>Инфекционные заболевания</Text>
          <Text style={S.infoValue}>{p.infect_diseases || '—'}</Text>
        </View>
      </View>
    </View>
  );
}
