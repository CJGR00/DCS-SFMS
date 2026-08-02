'use client';

import { useState } from 'react';
import { createQRCode } from './actions';

type Event = { id: string; name: string; department: string; activeFormTitle: string | null };

export default function QRCodeManager({
  events,
  currentAppUrl,
}: {
  events: Event[];
  currentAppUrl: string;
}) {
  const [eventId, setEventId] = useState(events[0]?.id ?? '');
  const [expiresAt, setExpiresAt] = useState('');
  const [appUrl, setAppUrl] = useState(currentAppUrl);
  const [savedUrlMsg, setSavedUrlMsg] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Sync client-configured URL on client mount
  useState(() => {
    if (typeof window !== 'undefined') {
      const customUrl = localStorage.getItem('sfms_public_app_url');
      if (customUrl) {
        setAppUrl(customUrl);
      }
    }
  });

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsCreating(true);
    try {
      await createQRCode(eventId, expiresAt || undefined);
      window.location.reload();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to create QR code.');
      setIsCreating(false);
    }
  };

  const handleSavePublicUrl = async () => {
    setSavedUrlMsg('');
    try {
      // Save NEXT_PUBLIC_APP_URL via API or localStorage setting
      localStorage.setItem('sfms_public_app_url', appUrl);
      setSavedUrlMsg('Public URL saved! Reloading QR codes...');
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch {
      alert('Failed to save public URL setting.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Public / Ngrok Tunnel URL Configurator */}
      <div style={{
        background: '#EFF6FF',
        border: '2px solid #93C5FD',
        borderRadius: '12px',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <strong style={{ fontSize: '1.15rem', color: '#1E3A8A', fontFamily: 'Space Grotesk, sans-serif' }}>
              🌐 Public Server / Ngrok Tunnel URL Configurator
            </strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '1rem', color: '#1E40AF' }}>
              Enter your free Ngrok URL or LAN IP address so respondents can scan QR codes from mobile phones on any network:
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            value={appUrl}
            onChange={(e) => setAppUrl(e.target.value)}
            placeholder="e.g. https://your-ngrok-domain.ngrok-free.app or http://192.168.18.57:3000"
            style={{
              flex: '1 1 350px',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              border: '2px solid #3B82F6',
              fontSize: '1.1rem',
              fontFamily: 'monospace',
              fontWeight: 600,
              color: '#0F172A',
              background: '#FFFFFF'
            }}
          />
          <button
            type="button"
            onClick={handleSavePublicUrl}
            style={{
              padding: '0.8rem 1.25rem',
              borderRadius: '8px',
              border: 'none',
              background: '#1D4ED8',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '1.05rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            Save Public URL
          </button>
        </div>

        {savedUrlMsg && (
          <p style={{ margin: 0, color: '#15803D', fontWeight: 700, fontSize: '0.95rem' }}>
            ✓ {savedUrlMsg}
          </p>
        )}
      </div>

      {/* QR Code Creation Form */}
      {events.length === 0 ? (
        <p style={{ color: '#64748B', fontSize: '1.05rem' }}>Create an event and an active form before generating a QR code.</p>
      ) : (
        <form onSubmit={submit} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '1.25rem', padding: '1.5rem', border: '2px solid #E2E8F0', borderRadius: '12px', background: '#F8FAFC' }}>
          <label style={labelStyle}>
            Select Event & Active Form
            <select value={eventId} onChange={(event) => setEventId(event.target.value)} style={inputStyle}>
              {events.map((event) => (
                <option key={event.id} value={event.id} disabled={!event.activeFormTitle}>
                  {event.name} — {event.activeFormTitle ?? 'No active form'}
                </option>
              ))}
            </select>
          </label>
          <label style={labelStyle}>
            Expiration Date (Optional)
            <input type="datetime-local" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} style={inputStyle} />
          </label>
          <button disabled={isCreating} style={buttonStyle}>
            {isCreating ? 'Generating QR Code...' : 'Generate Event QR Code'}
          </button>
          {error && <p role="alert" style={{ color: '#DC2626', margin: 0, width: '100%', fontWeight: 700, fontSize: '1rem' }}>{error}</p>}
        </form>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: 'grid', gap: '0.5rem', color: '#1E293B', fontSize: '1.05rem', fontWeight: 700, flex: '1 1 280px' };
const inputStyle: React.CSSProperties = { width: '100%', border: '2px solid #CBD5E1', borderRadius: '8px', padding: '0.8rem 1rem', background: '#FFFFFF', fontSize: '1.05rem', fontFamily: 'inherit' };
const buttonStyle: React.CSSProperties = { border: 0, borderRadius: '8px', padding: '0.85rem 1.35rem', background: '#0055FF', color: '#FFFFFF', cursor: 'pointer', fontWeight: 700, fontSize: '1.1rem', whiteSpace: 'nowrap' };
