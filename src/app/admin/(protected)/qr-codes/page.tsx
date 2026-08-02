import QRCodeManager from './QRCodeManager';
import QRCodeList from './QRCodeList';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getAppUrl } from '@/lib/appUrl';
import PageGuideNote from '@/components/PageGuideNote';

export default async function QRCodesPage() {
  const session = await requireAuth();
  if (!['SUPER_ADMIN', 'ADMIN'].includes(session.role)) {
    redirect('/admin/dashboard');
  }
  const [events, qrCodes] = await Promise.all([
    prisma.event.findMany({
      include: { Forms: { where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.qRCode.findMany({
      where: { archivedAt: null },
      include: { event: { include: { Forms: true } } },
      orderBy: { createdAt: 'desc' }
    }),
  ]);
  const baseUrl = await getAppUrl();

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#0055FF', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>QR ACCESS & GENERATION</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>Generate Event QR Codes</h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>Each scan is tracked in real-time and routes respondents directly to the event&apos;s active survey form.</p>
      </header>

      {/* Interactive System Guide Tutorial Note */}
      <PageGuideNote
        pageTitle="QR Access"
        overview="QR Access allows Administrators to generate downloadable QR code images for active campus events and configure public server/ngrok URLs for seamless mobile phone scanning."
        steps={[
          { title: 'Set Public / Ngrok URL', description: 'Enter or paste your free Ngrok URL (e.g. https://xxxx.ngrok-free.app) or LAN IP in the configurator field so phones on external networks can scan.' },
          { title: 'Select Event & Generate', description: 'Pick an active campus event and click Generate QR Code to create a unique scannable QR image.' },
          { title: 'Download & Share', description: 'Download high-resolution PNG QR images to display at event counters, windows, or bulletin boards.' }
        ]}
      />

      <QRCodeManager
        currentAppUrl={baseUrl}
        events={events.map((event) => ({
          id: event.id,
          name: event.name,
          department: event.department,
          activeFormTitle: event.Forms[0]?.title ?? null,
        }))}
      />

      <section>
        <h2 style={{ color: '#0F172A', fontSize: '1.4rem', marginBottom: '1.25rem', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>Generated QR Codes</h2>
        <QRCodeList qrCodes={qrCodes} baseUrl={baseUrl} />
      </section>
    </div>
  );
}
