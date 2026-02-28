/**
 * sections/Examination.jsx
 * Objective examination: face, lymph nodes, gums, hygiene, bite, X-ray.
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

function ExamGroup({ title, items, patient }) {
  return (
    <View style={{ marginBottom: 5 }}>
      <Text style={S.infoLabel}>{title}</Text>
      <View style={S.flagRow}>
        {items.map(([key, label]) => (
          <FlagItem key={key} checked={!!patient[key]} label={label} />
        ))}
      </View>
    </View>
  );
}

export function Examination({ patient }) {
  const p = patient || {};

  return (
    <View style={S.section}>
      <Text style={S.sectionTitle}>4. Данные объективного осмотра</Text>

      <ExamGroup title="Конфигурация лица" patient={p} items={[
        ['face_sym',  'Симметричная'],
        ['face_asym', 'Асимметричная'],
      ]} />

      <ExamGroup title="Лимфатические узлы" patient={p} items={[
        ['lymph_normal',   'Не увеличены'],
        ['lymph_enlarged', 'Увеличены'],
      ]} />

      <ExamGroup title="Состояние дёсен" patient={p} items={[
        ['gums_healthy',      'Здоровые'],
        ['gums_gingivitis',   'Гингивит'],
        ['gums_parodontitis', 'Пародонтит'],
      ]} />

      <ExamGroup title="Гигиена полости рта" patient={p} items={[
        ['hygiene_good',   'Хорошая'],
        ['hygiene_satisf', 'Удовлетворительная'],
        ['hygiene_bad',    'Неудовлетворительная'],
      ]} />

      <ExamGroup title="Прикус" patient={p} items={[
        ['bite_ortho', 'Ортогнатический'],
        ['bite_deep',  'Глубокий'],
        ['bite_open',  'Открытый'],
        ['bite_cross', 'Перекрёстный'],
      ]} />

      {/* X-ray */}
      <Text style={[S.infoLabel, { marginTop: 4, marginBottom: 3 }]}>Рентгенологические исследования</Text>
      <View style={S.flagRow}>
        <FlagItem checked={!!p.xray_pritsel} label="Прицельный снимок" />
        <FlagItem checked={!!p.xray_optg}    label="ОПТГ" />
        <FlagItem checked={!!p.xray_klkt}    label="КЛ/КТ" />
      </View>
      {p.xray_results && (
        <View style={{ marginTop: 3 }}>
          <Text style={S.infoLabel}>Описание рентгена</Text>
          <Text style={S.infoValue}>{p.xray_results}</Text>
        </View>
      )}
    </View>
  );
}
