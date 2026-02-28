/**
 * sections/Header.jsx
 * Fixed PDF page header — rendered on every page via fixed={true}.
 * Shows ministry line, clinic name, form №043, card number, date, logo.
 */
import { View, Text, Image } from '@react-pdf/renderer';
import { S, C } from '../styles.js';

const LOGO_URL =
  'https://cdn.codia.ai/projects/aabfa738-0f57-48ee-af8c-38f843cd3eca/resource/Meddentlogo.png';

function fmt(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('ru-RU'); } catch { return iso || '—'; }
}

/**
 * @param {{ cardNumber: string, createdAt: string }} props
 */
export function PdfHeader({ cardNumber, createdAt }) {
  return (
    <View style={S.pageHeader} fixed>
      <View style={S.pageHeaderLeft}>
        <Text style={S.pageHeaderMinistry}>
          Министерство здравоохранения
        </Text>
        <Text style={S.pageHeaderClinic}>MedDent PRO</Text>
        <Text style={S.pageHeaderForm}>Медицинская карта стоматологического больного. Форма №043/у</Text>
      </View>
      <View style={S.pageHeaderRight}>
        <Text style={S.pageHeaderCard}>Карта № {cardNumber || '—'}</Text>
        <Text style={S.pageHeaderDate}>Дата регистрации: {fmt(createdAt)}</Text>
      </View>
      <Image style={S.pageHeaderLogo} src={LOGO_URL} />
    </View>
  );
}
