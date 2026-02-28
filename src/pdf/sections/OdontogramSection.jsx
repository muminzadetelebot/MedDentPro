/**
 * sections/OdontogramSection.jsx
 * Dental formula (odontogram) — 32-tooth grid using marks from the DB.
 */
import { View, Text } from '@react-pdf/renderer';
import { S } from '../styles.js';

// Standard FDI two-digit tooth numbering
const UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11];
const UPPER_LEFT  = [21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41];
const LOWER_LEFT  = [31, 32, 33, 34, 35, 36, 37, 38];

function ToothCell({ number, mark }) {
  return (
    <View style={S.toothCell}>
      <Text style={S.toothNumber}>{number}</Text>
      <View style={S.toothBox}>
        {mark ? <Text style={S.toothMark}>{mark}</Text> : null}
      </View>
    </View>
  );
}

function JawRow({ teeth, odontogram, label }) {
  return (
    <View style={{ marginBottom: 6 }}>
      <Text style={[S.infoLabel, { marginBottom: 2 }]}>{label}</Text>
      <View style={S.odontogramGrid}>
        {teeth.map(num => (
          <ToothCell
            key={num}
            number={num}
            mark={odontogram?.[String(num)]?.mark || odontogram?.[num]?.mark || null}
          />
        ))}
      </View>
    </View>
  );
}

export function OdontogramSection({ patient }) {
  const odo = patient?.odontogram || {};

  return (
    <View style={S.section} break>
      <Text style={S.sectionTitle}>5. Зубная формула (одонтограмма)</Text>

      <JawRow teeth={[...UPPER_RIGHT, ...UPPER_LEFT]} odontogram={odo} label="Верхняя челюсть (18–28)" />
      <JawRow teeth={[...LOWER_RIGHT, ...LOWER_LEFT]} odontogram={odo} label="Нижняя челюсть (48–31)" />

      {/* Legend */}
      <View style={[S.flagRow, { marginTop: 4 }]}>
        {[
          ['К', 'Кариес'],
          ['П', 'Пломба'],
          ['Кор', 'Коронка'],
          ['И', 'Имплант'],
          ['R', 'Корень'],
          ['О', 'Отсутствует'],
        ].map(([mark, label]) => (
          <View key={mark} style={[S.flagItem, { width: '16%' }]}>
            <View style={[S.toothBox, { marginRight: 3 }]}>
              <Text style={S.toothMark}>{mark}</Text>
            </View>
            <Text style={[S.flagLabel, { fontSize: 6.5 }]}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
