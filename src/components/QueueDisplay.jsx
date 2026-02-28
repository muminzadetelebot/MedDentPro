/**
 * QueueDisplay.jsx
 * Public waiting-room display board.
 * Uses Supabase realtime via useRealtimeQueue — no localStorage.
 */
import { useState, useEffect, useRef } from 'react';
import { useRealtimeQueue } from '../hooks/useRealtimeQueue.js';

const LOGO_URL =
  'https://cdn.codia.ai/projects/aabfa738-0f57-48ee-af8c-38f843cd3eca/resource/Meddentlogo.png';

// ── Web Audio bell ──────────────────────────────────────────────
function playBell() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Ding tone: 880 Hz sine, decaying
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.2);
    // Second overtone
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.frequency.setValueAtTime(1320, ctx.currentTime);
    gain2.gain.setValueAtTime(0.25, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc2.start(ctx.currentTime);
    osc2.stop(ctx.currentTime + 0.8);
  } catch {
    // AudioContext not available — silently skip
  }
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function statusLabel(status) {
  const map = {
    waiting: 'Ожидает',
    serving: 'Идёт приём',
    done: 'Завершён',
    cancelled: 'Отменён',
  };
  return map[status] || status;
}

function fmt(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

export default function QueueDisplay() {
  const { queue, loading } = useRealtimeQueue();
  const [flash, setFlash] = useState(false);
  const [time, setTime] = useState(() => new Date());
  const prevServingNumRef = useRef(null);

  // Derive display data from realtime queue
  const active = queue.filter(q => q.status !== 'cancelled');
  const sorted = [...active].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const withNumbers = sorted.map((entry, i) => ({ ...entry, queueNumber: i + 1 }));
  const serving = withNumbers.find(q => q.status === 'in_progress' || q.status === 'serving') || null;
  const waiting = withNumbers.filter(q => q.status === 'waiting');
  const nextUp = waiting[0] || null;
  const displayList = withNumbers.filter(q => q.status !== 'done');

  // Bell + flash when serving changes
  useEffect(() => {
    const newNum = serving?.queueNumber ?? null;
    if (newNum !== null && newNum !== prevServingNumRef.current) {
      playBell();
      setFlash(true);
      setTimeout(() => setFlash(false), 1200);
    }
    prevServingNumRef.current = newNum;
  }, [serving?.queueNumber]);

  // Clock tick every second
  useEffect(() => {
    const tick = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  const dateStr = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="qd-root">
      {/* ── Header ── */}
      <div className="qd-header">
        <div className="qd-clinic-name">
          <img src={LOGO_URL} alt="MedDent PRO" style={{ height: 40, objectFit: 'contain' }} />
          <span style={{ marginLeft: 10, fontWeight: 800, fontSize: '1.3rem', color: '#0F3D5E' }}>
            MedDent <span style={{ color: '#1FB6B2' }}>PRO</span>
          </span>
        </div>
        <div className="qd-datetime">
          <div className="qd-date">{dateStr}</div>
          <div className="qd-time">
            {time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>

      {/* ── Main calling area ── */}
      <div className="qd-main">
        {/* Current (serving) */}
        <div className={`qd-card qd-card--serving${flash ? ' qd-card--flash' : ''}`}>
          <div className="qd-card-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
              <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
              <line x1="6" y1="1" x2="6" y2="4"/>
              <line x1="10" y1="1" x2="10" y2="4"/>
              <line x1="14" y1="1" x2="14" y2="4"/>
            </svg>
          </div>
          <div className="qd-card-label">Сейчас вызывается</div>
          {serving ? (
            <>
              <div className="qd-number qd-number--serving">{serving.queueNumber}</div>
              <div className="qd-patient-name">{serving.name || serving.patientName || 'Новый пациент'}</div>
            </>
          ) : (
            <div className="qd-number qd-number--empty">—</div>
          )}
        </div>

        {/* Next */}
        <div className="qd-card qd-card--next">
          <div className="qd-card-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </div>
          <div className="qd-card-label">Следующий</div>
          {nextUp ? (
            <>
              <div className="qd-number qd-number--next">{nextUp.queueNumber}</div>
              <div className="qd-patient-name qd-patient-name--muted">{nextUp.name || nextUp.patientName || 'Новый пациент'}</div>
            </>
          ) : (
            <div className="qd-number qd-number--empty">—</div>
          )}
        </div>
      </div>

      {/* ── Queue list ── */}
      <div className="qd-list-section">
        <div className="qd-list-title">Очередь на сегодня</div>
        {displayList.length === 0 ? (
          <div className="qd-list-empty">Очередь пуста</div>
        ) : (
          <table className="qd-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Пациент</th>
                <th>Время</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {displayList.map(entry => (
                <tr key={entry.id} className={`qd-row qd-row--${entry.status}`}>
                  <td>
                    <span className={`qd-num-chip qd-num-chip--${entry.status}`}>
                      {entry.queueNumber}
                    </span>
                  </td>
                  <td className="qd-name-cell">
                    {entry.name || entry.patientName || 'Новый пациент'}
                  </td>
                  <td className="qd-time-cell">{fmt(entry.created_at || entry.createdAt)}</td>
                  <td>
                    <span className={`qd-status-pill qd-status-pill--${entry.status}`}>
                      {statusLabel(entry.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="qd-footer">
        Обновляется в реальном времени
      </div>
    </div>
  );
}
