/**
 * buildPatientHtml.js
 * Builds a full self-contained HTML string for the patient PDF document.
 * Used by generatePatientPdf.js — no React dependency.
 *
 * Sections:
 *  1. Patient demographics
 *  2. Medical anamnesis
 *  3. Visit history table
 *  4. Treatment plan table
 *  5. Finance summary
 *  6. Doctor signature block
 */
import { COLORS, LOGO_URL, FONT_STACK } from './pdfStyles.js';

function esc(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function fmt(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('ru-RU');
  } catch {
    return esc(iso);
  }
}

function money(val) {
  if (val === null || val === undefined || val === '') return '—';
  return Number(val).toLocaleString('ru-RU') + ' сомони';
}

/**
 * @param {object} patient - patient row (snake_case from DB)
 * @param {Array}  visits  - visit rows mapped from DB
 * @param {Array}  plans   - treatment_plan rows mapped from DB
 * @param {string} doctorName
 * @returns {string} complete HTML document
 */
export function buildPatientHtml({ patient, visits, plans, doctorName }) {
  const p = patient || {};
  const name = esc(p.full_name || '');
  const dob  = fmt(p.birth_date);
  const phone = esc(p.phone || '—');
  const gender = p.gender === 'M' ? 'Мужской' : p.gender === 'Z' ? 'Женский' : '—';
  const card = esc(p.card_number || '');
  const created = fmt(p.created_at);
  const address = esc(p.address || '—');
  const passport = esc(p.passport_id || '—');
  const profession = esc(p.profession || '—');
  const printDate = new Date().toLocaleDateString('ru-RU', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  // Anam flags
  const anamList = [];
  if (p.anam_heart)     anamList.push('Заболевания сердца');
  if (p.anam_diabetes)  anamList.push('Сахарный диабет');
  if (p.anam_asthma)    anamList.push('Бронхиальная астма');
  if (p.anam_blood)     anamList.push('Заболевания крови');
  if (p.anam_epilepsy)  anamList.push('Эпилепсия');
  if (p.anam_other && p.anam_other_text) anamList.push(esc(p.anam_other_text));
  const anamStr = anamList.length ? anamList.join(', ') : 'Не указано';
  const allergyStr = p.allergy_yes ? (esc(p.allergy_text) || 'Аллергия (не уточнена)') : 'Нет';

  // Finance summary from visits
  const paidVisits = (visits || []).filter(v => v.paid !== null && v.paid !== undefined && v.paid !== '');
  const totalPaid = paidVisits.reduce((s, v) => s + (parseFloat(v.paid) || 0), 0);
  const totalVisits = (visits || []).length;

  // Visit rows HTML
  const visitRowsHtml = (visits || []).length === 0
    ? '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:12px">Нет визитов</td></tr>'
    : (visits || []).map((v, i) => `
        <tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
          <td>${esc(v.date || '')}</td>
          <td>${esc(v.doctor || '—')}</td>
          <td>${esc(v.specialty || '—')}</td>
          <td style="max-width:200px">${esc(v.complaints || '—')}</td>
          <td>${money(v.paid)}</td>
          <td>${esc(v.payment_form || v.paymentForm || '—')}</td>
        </tr>`).join('');

  // Treatment plan rows HTML
  const planRowsHtml = (plans || []).length === 0
    ? '<tr><td colspan="5" style="text-align:center;color:#64748b;padding:12px">Нет плана лечения</td></tr>'
    : (plans || []).map((pl, i) => `
        <tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
          <td>${esc(pl.tooth || '—')}</td>
          <td>${esc(pl.icd_code || pl.icdCode || '—')}</td>
          <td>${esc(pl.specialty || '—')}</td>
          <td>${esc(pl.priority || '—')}</td>
          <td>${money(pl.estimated_cost || pl.estimatedCost)}</td>
        </tr>`).join('');

  const css = `
    @page { size: A4 portrait; margin: 12mm 14mm; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: ${FONT_STACK}; font-size: 10pt; color: ${COLORS.text}; background: #fff; }
    h2 { font-size: 12pt; color: ${COLORS.blueDark}; margin-bottom: 8px; border-bottom: 2px solid ${COLORS.primary}; padding-bottom: 4px; }
    h3 { font-size: 10pt; color: ${COLORS.blueDark}; margin-bottom: 6px; }
    .page { page-break-after: always; }
    .page:last-child { page-break-after: auto; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 3px solid ${COLORS.primary}; }
    .header-logo { display: flex; align-items: center; gap: 8px; }
    .header-logo img { height: 36px; }
    .header-brand { font-size: 15pt; font-weight: 800; color: ${COLORS.blueDark}; }
    .header-brand span { color: ${COLORS.primary}; }
    .header-meta { text-align: right; font-size: 8pt; color: ${COLORS.muted}; }
    .header-meta strong { color: ${COLORS.text}; display: block; font-size: 9pt; }
    .section { margin-bottom: 18px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-top: 8px; }
    .info-row { display: flex; flex-direction: column; }
    .info-label { font-size: 7.5pt; color: ${COLORS.muted}; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 2px; }
    .info-value { font-size: 9.5pt; color: ${COLORS.text}; font-weight: 500; }
    .info-anam { margin-top: 10px; padding: 8px 10px; background: #fff9f0; border-left: 3px solid #d97706; border-radius: 4px; font-size: 9pt; }
    table { width: 100%; border-collapse: collapse; font-size: 8.5pt; margin-top: 8px; }
    th { background: ${COLORS.blueDark}; color: #fff; text-align: left; padding: 6px 8px; font-size: 8pt; font-weight: 600; }
    td { padding: 5px 8px; border-bottom: 1px solid ${COLORS.border}; vertical-align: top; }
    .finance-summary { display: flex; gap: 20px; margin-top: 10px; }
    .finance-card { flex: 1; background: ${COLORS.bg}; border: 1px solid ${COLORS.border}; border-radius: 6px; padding: 10px 14px; }
    .finance-card-label { font-size: 7.5pt; color: ${COLORS.muted}; text-transform: uppercase; margin-bottom: 4px; }
    .finance-card-value { font-size: 14pt; font-weight: 700; color: ${COLORS.blueDark}; }
    .signature-row { display: flex; gap: 40px; margin-top: 20px; padding-top: 12px; border-top: 1px dashed ${COLORS.border}; }
    .signature-block { flex: 1; }
    .signature-line { border-bottom: 1px solid ${COLORS.text}; margin-bottom: 4px; height: 28px; }
    .signature-label { font-size: 7.5pt; color: ${COLORS.muted}; }
    .stamp-box { width: 80px; height: 80px; border: 1px dashed ${COLORS.border}; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 7pt; color: ${COLORS.muted}; text-align: center; }
    .footer { margin-top: 12px; font-size: 7.5pt; color: ${COLORS.muted}; text-align: center; padding-top: 6px; border-top: 1px solid ${COLORS.border}; }
  `;

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>Карта пациента — ${name}</title>
  <style>${css}</style>
</head>
<body>

<!-- PAGE 1: Demographics + Anamnesis -->
<div class="page">
  <div class="header">
    <div class="header-logo">
      <img src="${LOGO_URL}" alt="MedDent PRO" />
      <div class="header-brand">MedDent <span>PRO</span></div>
    </div>
    <div class="header-meta">
      <strong>Медицинская карта пациента</strong>
      Дата создания: ${printDate}<br/>
      Карта №: ${card}
    </div>
  </div>

  <div class="section">
    <h2>1. Данные пациента</h2>
    <div class="info-grid">
      <div class="info-row"><span class="info-label">ФИО</span><span class="info-value">${name || '—'}</span></div>
      <div class="info-row"><span class="info-label">Дата рождения</span><span class="info-value">${dob}</span></div>
      <div class="info-row"><span class="info-label">Пол</span><span class="info-value">${gender}</span></div>
      <div class="info-row"><span class="info-label">Телефон</span><span class="info-value">${phone}</span></div>
      <div class="info-row"><span class="info-label">Паспорт / ID</span><span class="info-value">${passport}</span></div>
      <div class="info-row"><span class="info-label">Адрес</span><span class="info-value">${address}</span></div>
      <div class="info-row"><span class="info-label">Профессия</span><span class="info-value">${profession}</span></div>
      <div class="info-row"><span class="info-label">Дата регистрации</span><span class="info-value">${created}</span></div>
    </div>
  </div>

  <div class="section">
    <h2>2. Анамнез</h2>
    <div class="info-anam">
      <strong>Сопутствующие заболевания:</strong> ${anamStr}<br/>
      <strong>Аллергии:</strong> ${allergyStr}<br/>
      ${p.permanent_meds ? '<strong>Постоянные препараты:</strong> ' + esc(p.permanent_meds) + '<br/>' : ''}
      ${p.operations ? '<strong>Операции:</strong> ' + esc(p.operations) + '<br/>' : ''}
      ${p.infect_diseases ? '<strong>Инфекционные заболевания:</strong> ' + esc(p.infect_diseases) : ''}
    </div>
  </div>

  <div class="section">
    <h2>3. Финансовая сводка</h2>
    <div class="finance-summary">
      <div class="finance-card">
        <div class="finance-card-label">Всего визитов</div>
        <div class="finance-card-value">${totalVisits}</div>
      </div>
      <div class="finance-card">
        <div class="finance-card-label">Оплачено визитов</div>
        <div class="finance-card-value">${paidVisits.length}</div>
      </div>
      <div class="finance-card">
        <div class="finance-card-label">Общая сумма оплат</div>
        <div class="finance-card-value" style="color:${COLORS.primary}">${money(totalPaid)}</div>
      </div>
    </div>
  </div>
</div>

<!-- PAGE 2: Visit history -->
<div class="page">
  <div class="header">
    <div class="header-logo">
      <img src="${LOGO_URL}" alt="MedDent PRO" />
      <div class="header-brand">MedDent <span>PRO</span></div>
    </div>
    <div class="header-meta">
      <strong>${name}</strong>
      История визитов
    </div>
  </div>

  <div class="section">
    <h2>4. История визитов</h2>
    <table>
      <thead>
        <tr>
          <th>Дата</th><th>Врач</th><th>Специальность</th><th>Жалобы</th><th>Оплата</th><th>Форма оплаты</th>
        </tr>
      </thead>
      <tbody>${visitRowsHtml}</tbody>
    </table>
  </div>

  <div class="section">
    <h2>5. План лечения</h2>
    <table>
      <thead>
        <tr>
          <th>Зуб</th><th>МКБ-10</th><th>Специальность</th><th>Приоритет</th><th>Стоимость</th>
        </tr>
      </thead>
      <tbody>${planRowsHtml}</tbody>
    </table>
  </div>
</div>

<!-- PAGE 3: Signatures -->
<div class="page" style="page-break-after:auto">
  <div class="header">
    <div class="header-logo">
      <img src="${LOGO_URL}" alt="MedDent PRO" />
      <div class="header-brand">MedDent <span>PRO</span></div>
    </div>
    <div class="header-meta">
      <strong>${name}</strong>
      Подписи и печать
    </div>
  </div>

  <div class="section">
    <h2>6. Подписи</h2>
    <div class="signature-row">
      <div class="signature-block">
        <div class="signature-line"></div>
        <div class="signature-label">Подпись врача: ${esc(doctorName || '')}</div>
      </div>
      <div class="signature-block">
        <div class="signature-line"></div>
        <div class="signature-label">Подпись пациента: ${name}</div>
      </div>
      <div class="stamp-box">Печать<br/>клиники</div>
    </div>
  </div>

  <div class="footer">
    Документ сформирован системой MedDent PRO &bull; ${printDate} &bull; Карта №${card}
  </div>
</div>

</body>
</html>`;
}
