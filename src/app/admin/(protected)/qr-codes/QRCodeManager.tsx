'use client';

import { useState } from 'react';
import { createQRCode } from './actions';

type Event = { id: string; name: string; department: string; activeFormTitle: string | null };

export default function QRCodeManager({ events }: { events: Event[] }) {
  const [eventId, setEventId] = useState(events[0]?.id ?? '');
  const [expiresAt, setExpiresAt] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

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

  if (events.length === 0) {
    return <p style={{ color: '#64748b' }}>Create an event and an active form before generating a QR code.</p>;
  }

  return <form onSubmit={submit} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: '1rem', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }}>
    <label style={labelStyle}>Event<select value={eventId} onChange={(event) => setEventId(event.target.value)} style={inputStyle}>{events.map((event) => <option key={event.id} value={event.id} disabled={!event.activeFormTitle}>{event.name} — {event.activeFormTitle ?? 'No active form'}</option>)}</select></label>
    <label style={labelStyle}>Expiration (optional)<input type="datetime-local" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} style={inputStyle} /></label>
    <button disabled={isCreating} style={buttonStyle}>{isCreating ? 'Generating...' : 'Generate QR code'}</button>
    {error && <p role="alert" style={{ color: '#b91c1c', margin: 0, width: '100%' }}>{error}</p>}
  </form>;
}

const labelStyle: React.CSSProperties = { display: 'grid', gap: '0.45rem', color: '#334155', fontSize: '0.9rem', fontWeight: 600, flex: '1 1 250px' };
const inputStyle: React.CSSProperties = { width: '100%', border: '1px solid #cbd5e1', borderRadius: '7px', padding: '0.7rem 0.8rem', background: '#fff', font: 'inherit' };
const buttonStyle: React.CSSProperties = { border: 0, borderRadius: '7px', padding: '0.8rem 1.15rem', background: '#0055ff', color: '#fff', cursor: 'pointer', fontWeight: 700, font: 'inherit' };
