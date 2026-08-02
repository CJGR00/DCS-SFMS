'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ActivityLogActions() {
  const [cleaning, setCleaning] = useState(false);
  const router = useRouter();

  const handleCleanup = async () => {
    if (!confirm('⚠️ WARNING: This will permanently delete all audit logs older than 30 days. Please ensure you have downloaded the PDF archive first. Proceed?')) {
      return;
    }
    
    setCleaning(true);
    try {
      const res = await fetch('/api/admin/activity-log', {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cleanup operation failed');
      alert(`Cleanup completed! Removed ${data.count} older log entries.`);
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error executing log cleanup');
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div style={{
      background: '#F8FAFC',
      border: '2px solid #E2E8F0',
      borderRadius: '12px',
      padding: '1.25rem 1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1rem',
      boxShadow: '0 2px 6px rgba(0,0,0,0.01)'
    }}>
      <div>
        <strong style={{ fontSize: '1.15rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
          📦 Archive & Maintenance Tools
        </strong>
        <p style={{ margin: '0.2rem 0 0', color: '#475569', fontSize: '0.95rem' }}>
          Back up all logged system telemetry to a secure PDF report and purge logs older than 30 days.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <a
          href="/api/admin/activity-log"
          style={{
            background: '#0055FF',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            padding: '0.65rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            cursor: 'pointer'
          }}
        >
          📥 Download PDF Archive
        </a>
        <button
          onClick={handleCleanup}
          disabled={cleaning}
          style={{
            background: '#FEF2F2',
            color: '#DC2626',
            border: '1.5px solid #FCA5A5',
            borderRadius: '8px',
            padding: '0.65rem 1.25rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          {cleaning ? 'Purging Old Logs...' : '🧹 Purge Logs (>30 days)'}
        </button>
      </div>
    </div>
  );
}
