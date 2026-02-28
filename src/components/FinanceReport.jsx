import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { getVisitsForFinance } from '../api/visits.api';

function fmtDate(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleDateString('ru-RU'); } catch { return iso; }
}

function fmtMoney(n) {
  return (n || 0).toLocaleString('ru-RU');
}

function isoToYM(iso) {
  return iso ? iso.slice(0, 7) : '';
}

export default function FinanceReport({ onClose, session }) {
  const { t } = useLang();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('day'); // 'day' | 'month' | 'doctor'
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    getVisitsForFinance(dateFrom, dateTo).then(data => {
      if (cancelled) return;
      setVisits(data || []);
      setLoading(false);
    }).catch(err => {
      if (cancelled) return;
      setError(err.message || 'Ошибка загрузки');
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, [dateFrom, dateTo]);

  // ── Aggregation ───────────────────────────────────────────────

  // By day
  const byDay = {};
  visits.forEach(v => {
    const day = v.date || v.created_at?.slice(0, 10) || '';
    if (!day) return;
    byDay[day] = (byDay[day] || 0) + (parseFloat(v.paid) || 0);
  });
  const dayRows = Object.entries(byDay).sort((a, b) => a[0].localeCompare(b[0]));
  const dayTotal = dayRows.reduce((s, [, n]) => s + n, 0);

  // By month
  const byMonth = {};
  visits.forEach(v => {
    const ym = isoToYM(v.date || v.created_at);
    if (!ym) return;
    byMonth[ym] = (byMonth[ym] || 0) + (parseFloat(v.paid) || 0);
  });
  const monthRows = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0]));
  const monthTotal = monthRows.reduce((s, [, n]) => s + n, 0);

  // By doctor
  const byDoctor = {};
  visits.forEach(v => {
    const doc = v.doctor || '—';
    byDoctor[doc] = (byDoctor[doc] || 0) + (parseFloat(v.paid) || 0);
  });
  const doctorRows = Object.entries(byDoctor).sort((a, b) => b[1] - a[1]);
  const doctorTotal = doctorRows.reduce((s, [, n]) => s + n, 0);

  const currency = t('currency') || 'сомони';

  return (
    <div className="finance-root">
      {/* Toolbar */}
      <div className="finance-toolbar">
        <button className="cal-close-btn" onClick={onClose} title="Закрыть">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <span className="finance-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6, verticalAlign: 'middle' }}>
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
          {t('financeTitle') || 'Финансовый отчёт'}
        </span>

        {/* Date range */}
        <div className="finance-date-row">
          <label>{t('financeFrom') || 'С'}</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <label>{t('financeTo') || 'По'}</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
      </div>

      {/* Tabs */}
      <div className="finance-tabs">
        {[
          ['day',    t('financeByDay')    || 'По дням'],
          ['month',  t('financeByMonth')  || 'По месяцам'],
          ['doctor', t('financeByDoctor') || 'По врачам'],
        ].map(([key, label]) => (
          <button key={key}
            className={`finance-tab${tab === key ? ' finance-tab--active' : ''}`}
            onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      <div className="finance-body">
        {loading && <div className="finance-empty">Загрузка...</div>}
        {!loading && error && <div className="finance-error">{error}</div>}
        {!loading && !error && visits.length === 0 && (
          <div className="finance-empty">{t('financeNoData') || 'Нет данных за выбранный период'}</div>
        )}

        {!loading && !error && visits.length > 0 && (
          <>
            {/* Summary card */}
            <div className="finance-summary">
              <div className="finance-summary-item">
                <span className="finance-summary-label">{t('financeVisits') || 'Визитов'}</span>
                <span className="finance-summary-value">{visits.length}</span>
              </div>
              <div className="finance-summary-item finance-summary-item--main">
                <span className="finance-summary-label">{t('financeTotal') || 'Итого оплачено'}</span>
                <span className="finance-summary-value">{fmtMoney(tab === 'day' ? dayTotal : tab === 'month' ? monthTotal : doctorTotal)} {currency}</span>
              </div>
            </div>

            {/* By day */}
            {tab === 'day' && (
              <div className="finance-table-wrap">
                <table className="finance-table">
                  <thead>
                    <tr>
                      <th>{t('financeDate') || 'Дата'}</th>
                      <th style={{ textAlign: 'right' }}>{t('financePaid') || 'Оплачено'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dayRows.map(([day, amt]) => (
                      <tr key={day}>
                        <td>{fmtDate(day)}</td>
                        <td style={{ textAlign: 'right' }}><strong>{fmtMoney(amt)}</strong> {currency}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="finance-total-row">
                      <td><strong>{t('financeTotal') || 'Итого'}</strong></td>
                      <td style={{ textAlign: 'right' }}><strong>{fmtMoney(dayTotal)} {currency}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {/* By month */}
            {tab === 'month' && (
              <div className="finance-table-wrap">
                <table className="finance-table">
                  <thead>
                    <tr>
                      <th>{t('financeMonth') || 'Месяц'}</th>
                      <th style={{ textAlign: 'right' }}>{t('financePaid') || 'Оплачено'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthRows.map(([ym, amt]) => (
                      <tr key={ym}>
                        <td>{ym}</td>
                        <td style={{ textAlign: 'right' }}><strong>{fmtMoney(amt)}</strong> {currency}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="finance-total-row">
                      <td><strong>{t('financeTotal') || 'Итого'}</strong></td>
                      <td style={{ textAlign: 'right' }}><strong>{fmtMoney(monthTotal)} {currency}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {/* By doctor */}
            {tab === 'doctor' && (
              <div className="finance-table-wrap">
                <table className="finance-table">
                  <thead>
                    <tr>
                      <th>{t('financeDoctor') || 'Врач'}</th>
                      <th style={{ textAlign: 'right' }}>{t('financeVisits') || 'Визиты'}</th>
                      <th style={{ textAlign: 'right' }}>{t('financePaid') || 'Оплачено'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctorRows.map(([doc, amt]) => {
                      const count = visits.filter(v => (v.doctor || '—') === doc).length;
                      return (
                        <tr key={doc}>
                          <td>{doc}</td>
                          <td style={{ textAlign: 'right' }}>{count}</td>
                          <td style={{ textAlign: 'right' }}><strong>{fmtMoney(amt)}</strong> {currency}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="finance-total-row">
                      <td><strong>{t('financeTotal') || 'Итого'}</strong></td>
                      <td style={{ textAlign: 'right' }}>{visits.length}</td>
                      <td style={{ textAlign: 'right' }}><strong>{fmtMoney(doctorTotal)} {currency}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
