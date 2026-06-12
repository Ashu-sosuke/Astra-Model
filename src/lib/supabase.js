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

// Check if environment variables are missing (common on Vercel initial deploys)
const hasConfig = SUPABASE_URL && SUPABASE_KEY;

if (!hasConfig) {
  const missingVars = [];
  if (!SUPABASE_URL) missingVars.push('VITE_SUPABASE_URL');
  if (!SUPABASE_KEY) missingVars.push('VITE_SUPABASE_ANON_KEY');
  
  const errMsg = `⚠️ CONFIGURATION ERROR: The following Supabase environment variable(s) are missing:\n` +
                 `${missingVars.map(v => `  - ${v}`).join('\n')}\n\n` +
                 `If this is a Vercel deployment, please add these keys in the Vercel Dashboard under Project Settings -> Environment Variables, and then trigger a REDEPLOY.\n\n` +
                 `Values you need to set:\n` +
                 `  VITE_SUPABASE_URL=https://yufngipguuuxdvyucpef.supabase.co\n` +
                 `  VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (your public anon key)`;
  console.error(errMsg);

  if (typeof window !== 'undefined') {
    // Show a beautiful full-screen overlay so the user knows exactly what's wrong
    const showOverlay = () => {
      const root = document.getElementById('root');
      if (root) {
        root.innerHTML = `
          <div style="
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #030711;
            font-family: system-ui, -apple-system, sans-serif;
            color: #ef4444;
            padding: 20px;
            box-sizing: border-box;
          ">
            <div style="
              background: rgba(15, 23, 42, 0.6);
              border: 1px solid rgba(239, 68, 68, 0.3);
              border-radius: 16px;
              padding: 40px;
              max-width: 650px;
              width: 100%;
              box-shadow: 0 24px 48px rgba(0, 0, 0, 0.5);
              backdrop-filter: blur(10px);
            ">
              <div style="font-size: 3rem; margin-bottom: 20px; color: #f59e0b;">⚠️</div>
              <h1 style="color: #f1f5f9; font-size: 1.8rem; font-weight: 800; margin: 0 0 16px 0;">Configuration Required</h1>
              <p style="color: #94a3b8; font-size: 1rem; line-height: 1.6; margin-bottom: 24px;">
                The AstraSOS frontend has been compiled without the necessary Supabase environment variables. To resolve the blank screen, please follow the steps below:
              </p>
              
              <div style="margin-bottom: 24px;">
                <h3 style="color: #f1f5f9; font-size: 1rem; margin: 0 0 10px 0; font-weight: 600;">1. In Vercel Project Settings:</h3>
                <div style="background: #1e293b; color: #cbd5e1; padding: 16px; border-radius: 8px; font-family: monospace; font-size: 0.85rem; line-height: 1.6;">
                  <strong>VITE_SUPABASE_URL</strong>:<br/>
                  <span style="color: #3b82f6;">https://yufngipguuuxdvyucpef.supabase.co</span><br/><br/>
                  <strong>VITE_SUPABASE_ANON_KEY</strong>:<br/>
                  <span style="color: #10b981; word-break: break-all;">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1Zm5naXBndXV1eGR2eXVjcGVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczOTQ2NTYsImV4cCI6MjA5Mjk3MDY1Nn0.M555FF8jZoxS850ToFFquyylqzADQ-WnSE9hkaLzZyo</span>
                </div>
              </div>
              
              <div style="margin-bottom: 24px;">
                <h3 style="color: #f1f5f9; font-size: 1rem; margin: 0 0 10px 0; font-weight: 600;">2. Trigger a Redeploy:</h3>
                <p style="color: #94a3b8; font-size: 0.9rem; line-height: 1.6; margin: 0;">
                  Once the environment variables are saved, you <strong>must trigger a new deployment</strong> in Vercel. Vite injects these variables during the build process, so a simple runtime reload won't apply them without a rebuild.
                </p>
              </div>

              <div style="border-top: 1px solid rgba(148, 163, 184, 0.08); padding-top: 20px; font-size: 0.85rem; color: #64748b;">
                Local dev server users: Make sure your <code>Landing/.env</code> file contains these keys and restart Vite.
              </div>
            </div>
          </div>
        `;
      }
    };
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showOverlay);
    } else {
      showOverlay();
    }
  }
}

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

export const supabase = createClient(
  SUPABASE_URL || 'https://placeholder-url-missing.supabase.co',
  SUPABASE_KEY || 'placeholder-key-missing'
);

