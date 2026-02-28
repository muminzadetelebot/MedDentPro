/**
 * usePatients.js
 * Hook that fetches patients from Supabase with server-side search and sort.
 *
 * Features:
 * - Server-side ilike search on full_name
 * - Server-side ordering (created_at desc | asc, full_name asc | desc)
 * - 300ms debounce on search
 * - Cancellation on unmount / param change
 *
 * Requires DB index:
 *   CREATE INDEX IF NOT EXISTS idx_patients_full_name ON patients USING gin(full_name gin_trgm_ops);
 *   CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients (created_at DESC);
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { getSupabaseClient } from '../utils/supabase.js';

const sb = () => getSupabaseClient();

const DEBOUNCE_MS = 300;

/**
 * @param {object} params
 * @param {string} params.search  - free-text search (ilike on full_name)
 * @param {'newest'|'oldest'|'az'|'za'} params.sortBy - sort direction
 * @param {object|null} params.session - session object for clinic filtering
 */
export function usePatients({ search = '', sortBy = 'newest', session = null } = {}) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Keep a ref for debounce timer
  const debounceRef = useRef(null);
  // Keep a ref to cancel stale requests
  const cancelRef = useRef(false);

  const fetchPatients = useCallback(async (searchVal, sortVal, sess) => {
    cancelRef.current = false;
    setLoading(true);
    setError(null);

    try {
      let q = sb()
        .from('patients')
        .select('id, full_name, birth_date, phone, gender, card_number, created_at, clinic_id, doctor_id, is_deleted')
        .eq('is_deleted', false);

      // Clinic filter (skip for superadmin)
      if (sess && sess.role !== 'superadmin') {
        const cid = sess.clinicId;
        if (cid && cid !== 'undefined' && cid !== 'null') {
          q = q.eq('clinic_id', cid);
        }
      }
      if (sess && sess.role === 'doctor' && sess.id) {
        q = q.eq('doctor_id', String(sess.id));
      }

      // Server-side search
      if (searchVal && searchVal.trim().length > 0) {
        q = q.ilike('full_name', `%${searchVal.trim()}%`);
      }

      // Server-side sort
      switch (sortVal) {
        case 'oldest':
          q = q.order('created_at', { ascending: true });
          break;
        case 'az':
          q = q.order('full_name', { ascending: true });
          break;
        case 'za':
          q = q.order('full_name', { ascending: false });
          break;
        case 'newest':
        default:
          q = q.order('created_at', { ascending: false });
          break;
      }

      const { data, error: sbError } = await q;

      if (cancelRef.current) return; // stale response — discard

      if (sbError) {
        console.error('[usePatients] Supabase error:', sbError.message, sbError.details);
        setError(sbError.message || 'Ошибка загрузки пациентов');
        setPatients([]);
      } else {
        setPatients(data || []);
        setError(null);
      }
    } catch (err) {
      if (cancelRef.current) return;
      console.error('[usePatients] Unexpected:', err);
      setError(err.message || 'Неожиданная ошибка');
      setPatients([]);
    } finally {
      if (!cancelRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Debounce only the search param
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      fetchPatients(search, sortBy, session);
    }, search ? DEBOUNCE_MS : 0); // no debounce on sort-only change if search is empty

    return () => {
      cancelRef.current = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, sortBy, session, fetchPatients]);

  const refetch = useCallback(() => {
    fetchPatients(search, sortBy, session);
  }, [search, sortBy, session, fetchPatients]);

  return { patients, loading, error, refetch };
}
