'use client';

import { useEffect, useState } from 'react';
import { archiveQRCode } from './actions';

type QRCode = {
  id: string;
  codeString: string;
  scanCount: number;
  expiresAt: Date | null;
  event: { name: string; department: string };
};

export default function QRCodeList({ qrCodes, baseUrl }: { qrCodes: QRCode[]; baseUrl: string }) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [effectiveBaseUrl, setEffectiveBaseUrl] = useState(baseUrl);

  useEffect(() => {
    const customUrl = localStorage.getItem('sfms_public_app_url');
    if (customUrl) {
      setEffectiveBaseUrl(customUrl);
    }
  }, [baseUrl]);

  const handleArchive = async (id: string, eventName: string) => {
    if (!confirm(`Archive the QR code for "${eventName}"? It will be moved to the safety bin.`)) return;
    setDeletingId(id);
    try {
      await archiveQRCode(id);
      window.location.reload();
    } catch {
      alert('Failed to archive QR code. Please try again.');
      setDeletingId(null);
    }
  };

  // Build the QR image src with the user's configured base URL
  const qrImageSrc = (qrCodeId: string) => {
    const encodedBase = encodeURIComponent(effectiveBaseUrl.replace(/\/$/, ''));
    return `/api/qr-codes/${qrCodeId}?baseUrl=${encodedBase}`;
  };

  if (qrCodes.length === 0) {
    return <p style={{ color: '#64748B', fontSize: '1.1rem' }}>No QR codes have been generated yet.</p>;
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {qrCodes.map((qrCode) => {
        const cleanBase = effectiveBaseUrl.replace(/\/$/, '');
        const scanUrl = `${cleanBase}/q/${qrCode.codeString}`;
        const isDeleting = deletingId === qrCode.id;

        return (
          <article
            key={qrCode.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '140px 1fr auto',
              gap: '1.5rem',
              alignItems: 'center',
              padding: '1.25rem',
              background: '#FFFFFF',
              border: '2px solid #E2E8F0',
              borderRadius: '14px',
              opacity: isDeleting ? 0.5 : 1,
              boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
              transition: 'opacity 0.2s',
            }}
          >
            <img
              src={qrImageSrc(qrCode.id)}
              alt={`QR code for ${qrCode.event.name}`}
              width={140}
              height={140}
              style={{ width: '140px', height: '140px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
            />
            <div>
              <strong style={{ fontSize: '1.35rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
                {qrCode.event.name}
              </strong>
              <p style={{ color: '#475569', margin: '0.4rem 0 0.6rem', fontSize: '1.05rem' }}>
                {qrCode.event.department} · <strong>{qrCode.scanCount} scans</strong> · {qrCode.expiresAt ? `Expires ${new Date(qrCode.expiresAt).toLocaleString()}` : 'No expiration'}
              </p>
              <div style={{ wordBreak: 'break-all', display: 'inline-block', background: '#F1F5F9', padding: '0.4rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1' }}>
                <a href={scanUrl} target="_blank" rel="noreferrer" style={{ color: '#0055FF', fontSize: '1rem', fontWeight: 700, textDecoration: 'underline' }}>
                  {scanUrl}
                </a>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <a
                href={qrImageSrc(qrCode.id)}
                download={`QR_${qrCode.event.name.replace(/[^a-zA-Z0-9]/g, '_')}.png`}
                style={{
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.75rem 1.25rem',
                  background: '#0055FF',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: '1rem',
                  whiteSpace: 'nowrap',
                  display: 'inline-block',
                }}
              >
                Download PNG
              </a>
              <button
                onClick={() => handleArchive(qrCode.id, qrCode.event.name)}
                disabled={isDeleting}
                title="Archive QR code"
                style={{
                  border: '2px solid #FCA5A5',
                  borderRadius: '8px',
                  padding: '0.75rem 1.25rem',
                  background: '#FFFFFF',
                  color: '#DC2626',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  fontSize: '1rem',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.15s',
                }}
              >
                {isDeleting ? 'Archiving…' : '🗑️ Archive'}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
