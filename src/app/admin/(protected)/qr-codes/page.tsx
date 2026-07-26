import QRCodeManager from './QRCodeManager';
import QRCodeList from './QRCodeList';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function QRCodesPage() {
  const session = await requireAuth();
  if (session.role !== 'ADMIN') {
    redirect('/admin/dashboard');
  }
  const [events, qrCodes] = await Promise.all([
    prisma.event.findMany({
      include: { Forms: { where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.qRCode.findMany({ include: { event: true }, orderBy: { createdAt: 'desc' } }),
  ]);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gap: '2rem' }}>
      <header>
        <p style={{ color: '#0055ff', fontWeight: 700, margin: 0 }}>QR ACCESS</p>
        <h1 style={{ fontSize: '2rem', color: '#0f172a', margin: '0.35rem 0' }}>Generate event QR codes</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Each scan is tracked and routes respondents to the event&apos;s active feedback form.</p>
      </header>

      <QRCodeManager
        events={events.map((event) => ({
          id: event.id,
          name: event.name,
          department: event.department,
          activeFormTitle: event.Forms[0]?.title ?? null,
        }))}
      />

      <section>
        <h2 style={{ color: '#0f172a', fontSize: '1.25rem' }}>Generated codes</h2>
        <QRCodeList qrCodes={qrCodes} baseUrl={baseUrl} />
      </section>
    </div>
  );
}
