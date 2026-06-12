/**
 * Supabase Client Configuration
 * 
 * CRITICAL SECURITY REMINDER:
 * - Use ONLY the public 'anon' key for the frontend.
 * - NEVER use the 'service_role' key in client-side code.
 *   The service_role key bypasses Row Level Security (RLS) and gives full write/delete 
 *   privileges. If exposed in the browser, anyone can steal it and wipe/exfiltrate the database.
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Runtime Security Guard to detect accidental leakage of service_role keys
if (SUPABASE_KEY && SUPABASE_KEY.startsWith('eyJ') && SUPABASE_KEY.length > 200) {
  try {
    const parts = SUPABASE_KEY.split('.');
    if (parts.length === 3) {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decodedPayload = JSON.parse(window.atob(base64));
      
      if (decodedPayload.role === 'service_role' || JSON.stringify(decodedPayload).includes('service_role')) {
        const errMsg = 'CRITICAL SECURITY ERROR: The Supabase service_role key was detected on the frontend. ' +
                       'This key bypasses RLS policies and must NEVER be exposed in the browser bundle. ' +
                       'Please replace it with the public "anon" key in your Landing/.env file.';
        console.error(errMsg);
        throw new Error(errMsg);
      }
    }
  } catch (err) {
    if (err.message.includes('CRITICAL SECURITY ERROR')) {
      throw err;
    }
  }
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

