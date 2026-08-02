'use client';

import { useState } from 'react';

export default function SystemControlClient() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleShutdown = async () => {
    if (!confirm('⚠️ WARNING: This will immediately SHUT DOWN the survey backend server. The site will become offline and unreachable. You will have to run the Desktop "Start_DCS_SFMS" script to turn it back on. Proceed?')) {
      return;
    }
    setLoading(true);
    setMsg('Sending shutdown command to PM2 process controller...');
    try {
      const res = await fetch('/api/admin/system/shutdown', {
        method: 'POST'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Shutdown call failed');
      setMsg('Shutdown sequence initiated successfully. The application server is closing down...');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Error executing shutdown sequence.');
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: '#FFFFFF',
      border: '2px solid #E2E8F0',
      borderRadius: '14px',
      padding: '2rem',
      boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
      display: 'grid',
      gap: '1.5rem'
    }}>
      <div>
        <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
          🔌 Remote Application Shutdown
        </h3>
        <p style={{ margin: '0.4rem 0 0', color: '#475569', fontSize: '1.05rem', lineHeight: 1.5 }}>
          Clicking the shutdown button will gracefully stop the running Next.js application service in the background. The survey and administrator panels will be completely offline until restarted.
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <button
          onClick={handleShutdown}
          disabled={loading}
          style={{
            background: '#DC2626',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            padding: '0.85rem 1.5rem',
            fontSize: '1.05rem',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Shutting Down Server...' : '🔴 Shut Down Server Process'}
        </button>

        {msg && (
          <span style={{
            fontSize: '1.05rem',
            color: '#B45309',
            background: '#FEF3C7',
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            fontWeight: 600,
            border: '1px solid #FCD34D'
          }}>
            {msg}
          </span>
        )}
      </div>
    </div>
  );
}
