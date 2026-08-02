import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import PageGuideNote from '@/components/PageGuideNote';
import SystemControlClient from './SystemControlClient';

export default async function SystemControlPage() {
  const session = await requireAuth();
  if (session.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard');
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#0055FF', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>SYSTEM MAINTENANCE</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
          ⚙️ System Control & Shutdown
        </h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>
          Manage the background server processes directly from the browser window.
        </p>
      </header>

      <PageGuideNote
        pageTitle="System Control"
        overview="This maintenance screen permits Super Administrators to view status details and safely shut down the backend Node processes remotely."
        steps={[
          { title: 'Remote Shutdown', description: 'Gracefully halts the PM2 application process running on the host system.' },
          { title: 'Restarting Server', description: 'If shut down, the system must be manually turned back on using the Desktop startup script.' }
        ]}
      />

      <SystemControlClient />
    </div>
  );
}
