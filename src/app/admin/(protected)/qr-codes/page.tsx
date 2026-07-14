import QRCodeManager from './QRCodeManager';
import { prisma } from '@/lib/prisma';

export default async function QRCodesPage() {
  const [events, qrCodes] = await Promise.all([
    prisma.event.findMany({
      include: { Forms: { where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.qRCode.findMany({ include: { event: true }, orderBy: { createdAt: 'desc' } }),
  ]);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  return <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gap: '2rem' }}>
    <header><p style={{ color: '#0055ff', fontWeight: 700, margin: 0 }}>QR ACCESS</p><h1 style={{ fontSize: '2rem', color: '#0f172a', margin: '0.35rem 0' }}>Generate event QR codes</h1><p style={{ color: '#64748b', margin: 0 }}>Each scan is tracked and routes respondents to the event’s active feedback form.</p></header>
    <QRCodeManager events={events.map((event) => ({ id: event.id, name: event.name, department: event.department, activeFormTitle: event.Forms[0]?.title ?? null }))} />
    <section><h2 style={{ color: '#0f172a', fontSize: '1.25rem' }}>Generated codes</h2><div style={{ display: 'grid', gap: '1rem' }}>{qrCodes.length === 0 ? <p style={{ color: '#64748b' }}>No QR codes have been generated yet.</p> : qrCodes.map((qrCode) => { const scanUrl = `${baseUrl}/q/${qrCode.codeString}`; return <article key={qrCode.id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '1.25rem', alignItems: 'center', padding: '1rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}><img src={`/api/qr-codes/${qrCode.id}`} alt={`QR code for ${qrCode.event.name}`} width={120} height={120} style={{ width: '120px', height: '120px' }} /><div><strong>{qrCode.event.name}</strong><p style={{ color: '#64748b', margin: '0.4rem 0', fontSize: '0.9rem' }}>{qrCode.event.department} · {qrCode.scanCount} scans · {qrCode.expiresAt ? `Expires ${qrCode.expiresAt.toLocaleString()}` : 'No expiration'}</p><a href={scanUrl} target="_blank" rel="noreferrer" style={{ color: '#0055ff', fontSize: '0.85rem', wordBreak: 'break-all' }}>{scanUrl}</a></div></article>; })}</div></section>
  </div>;
}
