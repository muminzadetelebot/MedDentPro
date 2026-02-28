/**
 * safeQuery.js
 * Centralized Supabase query wrapper.
 * All API functions should use safeQuery / safeInsert / safeUpdate.
 */

/**
 * Wraps a Supabase query function (must return { data, error }).
 * @param {string} label  - context label for error logging
 * @param {Function} queryFn - async function that returns { data, error }
 * @returns {{ data: any, error: Error|null }}
 */
export async function safeQuery(label, queryFn) {
  try {
    const { data, error } = await queryFn();
    if (error) {
      console.error(`[${label}] Supabase error:`, error.message, error.details, error.hint);
      return { data: null, error };
    }
    return { data, error: null };
  } catch (err) {
    console.error(`[${label}] Unexpected error:`, err.message || err);
    return { data: null, error: err };
  }
}

/**
 * Insert wrapper. Returns inserted row or null.
 */
export async function safeInsert(label, queryFn) {
  const { data, error } = await safeQuery(label, queryFn);
  return error ? null : data;
}

/**
 * Update wrapper. Returns updated row or null.
 */
export async function safeUpdate(label, queryFn) {
  const { data, error } = await safeQuery(label, queryFn);
  return error ? null : data;
}

/**
 * Delete wrapper. Returns true on success, false on error.
 */
export async function safeDelete(label, queryFn) {
  const { error } = await safeQuery(label, queryFn);
  return !error;
}
