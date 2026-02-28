/**
 * useRealtimeQueue.js
 * Hook: subscribes to Supabase realtime changes on the queue table.
 * Falls back to polling every 15s if realtime is unavailable.
 *
 * Architecture:
 *   Component → useRealtimeQueue() → Supabase realtime channel → queue.api.js
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { getSupabaseClient } from '../utils/supabase.js';
import { getQueueToday, updateQueueEntry } from '../api/queue.api.js';

const POLL_INTERVAL_MS = 15000;

/**
 * @returns {{
 *   queue: Array,
 *   loading: boolean,
 *   error: string|null,
 *   updateStatus: (id: string, status: string) => Promise<void>,
 *   refetch: () => void,
 * }}
 */
export function useRealtimeQueue() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const channelRef = useRef(null);
  const pollRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchQueue = useCallback(async () => {
    try {
      const data = await getQueueToday();
      if (mountedRef.current) {
        setQueue(data || []);
        setError(null);
        setLoading(false);
      }
    } catch (err) {
      if (mountedRef.current) {
        console.error('[useRealtimeQueue] fetch error:', err);
        setError(err.message || 'Ошибка загрузки очереди');
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const sb = getSupabaseClient();

    // Initial load
    fetchQueue();

    // ── Supabase Realtime subscription ──────────────────────
    try {
      const channel = sb
        .channel('queue-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'queue' },
          (payload) => {
            // Re-fetch full list on any change (INSERT/UPDATE/DELETE)
            // This avoids complex merge logic and always shows fresh data
            if (mountedRef.current) fetchQueue();
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            // Realtime active — no need for polling
            if (pollRef.current) {
              clearInterval(pollRef.current);
              pollRef.current = null;
            }
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            // Fallback to polling
            console.warn('[useRealtimeQueue] Realtime unavailable, falling back to polling');
            if (!pollRef.current) {
              pollRef.current = setInterval(fetchQueue, POLL_INTERVAL_MS);
            }
          }
        });

      channelRef.current = channel;
    } catch (err) {
      // Realtime setup failed — use polling fallback
      console.warn('[useRealtimeQueue] Realtime setup failed, using polling:', err.message);
      pollRef.current = setInterval(fetchQueue, POLL_INTERVAL_MS);
    }

    return () => {
      mountedRef.current = false;
      // Unsubscribe from realtime
      if (channelRef.current) {
        try {
          const sb2 = getSupabaseClient();
          sb2.removeChannel(channelRef.current);
        } catch { /* ignore */ }
        channelRef.current = null;
      }
      // Clear polling fallback
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [fetchQueue]);

  /**
   * Update a queue entry status through the API layer.
   */
  const updateStatus = useCallback(async (id, status) => {
    try {
      await updateQueueEntry(id, { status });
      // Optimistic UI update — realtime will confirm
      setQueue(prev =>
        prev.map(entry => entry.id === id ? { ...entry, status } : entry)
      );
    } catch (err) {
      console.error('[useRealtimeQueue] updateStatus error:', err);
    }
  }, []);

  return {
    queue,
    loading,
    error,
    updateStatus,
    refetch: fetchQueue,
  };
}
