'use client';

import { useState } from 'react';
import { deleteQRCode } from './actions';

type QRCode = {
  id: string;
  codeString: string;
  scanCount: number;
  expiresAt: Date | null;
  event: { name: string; department: string };
};

export default function QRCodeList({ qrCodes, baseUrl }: { qrCodes: QRCode[]; baseUrl: string }) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, eventName: string) => {
    if (!confirm(`Delete the QR code for "${eventName}"? It will become permanently unusable.`)) return;
    setDeletingId(id);
    try {
      await deleteQRCode(id);
      window.location.reload();
    } catch {
      alert('Failed to delete QR code. Please try again.');
      setDeletingId(null);
    }
  };

  if (qrCodes.length === 0) {
    return <p style={{ color: '#64748b' }}>No QR codes have been generated yet.</p>;
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {qrCodes.map((qrCode) => {
        const scanUrl = `${baseUrl}/q/${qrCode.codeString}`;
        const isDeleting = deletingId === qrCode.id;
        return (
          <article
            key={qrCode.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '120px 1fr auto',
              gap: '1.25rem',
              alignItems: 'center',
              padding: '1rem',
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              opacity: isDeleting ? 0.5 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            <img
              src={`/api/qr-codes/${qrCode.id}`}
              alt={`QR code for ${qrCode.event.name}`}
              width={120}
              height={120}
              style={{ width: '120px', height: '120px' }}
            />
            <div>
              <strong>{qrCode.event.name}</strong>
              <p style={{ color: '#64748b', margin: '0.4rem 0', fontSize: '0.9rem' }}>
                {qrCode.event.department} · {qrCode.scanCount} scans · {qrCode.expiresAt ? `Expires ${qrCode.expiresAt.toLocaleString()}` : 'No expiration'}
              </p>
              <a href={scanUrl} target="_blank" rel="noreferrer" style={{ color: '#0055ff', fontSize: '0.85rem', wordBreak: 'break-all' }}>
                {scanUrl}
              </a>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <a
                href={`/api/qr-codes/${qrCode.id}`}
                download={`QR_${qrCode.event.name.replace(/[^a-zA-Z0-9]/g, '_')}.png`}
                style={{
                  border: '1px solid #0055ff',
                  borderRadius: '8px',
                  padding: '0.5rem 1rem',
                  background: '#0055ff',
                  color: '#fff',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  whiteSpace: 'nowrap',
                  display: 'inline-block',
                }}
              >
                Download PNG
              </a>
              <button
                onClick={() => handleDelete(qrCode.id, qrCode.event.name)}
                disabled={isDeleting}
                title="Delete QR code"
                style={{
                  border: '1px solid #fca5a5',
                  borderRadius: '8px',
                  padding: '0.5rem 1rem',
                  background: '#fff',
                  color: '#dc2626',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => { if (!isDeleting) (e.currentTarget.style.background = '#fef2f2'); }}
                onMouseLeave={(e) => { (e.currentTarget.style.background = '#fff'); }}
              >
                {isDeleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
