import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import PageGuideNote from '@/components/PageGuideNote';
import ArchiveListClient from './ArchiveListClient';

export default async function ArchivePage() {
  const session = await requireAuth();
  if (!['SUPER_ADMIN', 'ADMIN'].includes(session.role)) {
    redirect('/admin/dashboard');
  }

  const archivedForms = await prisma.surveyForm.findMany({
    where: { status: 'ARCHIVED' },
    include: {
      event: true,
      _count: { select: { Questions: true, Responses: true } }
    },
    orderBy: { archivedAt: 'desc' }
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#DC2626', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>TRASH & ARCHIVE BIN</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>Archived Survey Forms</h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>View, manage, and restore archived feedback forms while preserving historical survey responses.</p>
      </header>

      <PageGuideNote
        pageTitle="Trash / Archive"
        overview="The Archive safety bin prevents accidental data loss by preserving survey forms and their associated respondent records instead of deleting them permanently."
        steps={[
          { title: 'Preserved Responses', description: 'All historical feedback responses remain stored in the database for analytics and reports.' },
          { title: 'Restore Form', description: 'Click Restore to reactivate an archived form back to the active Form Builder list.' },
          { title: 'Super Admin Privileges', description: 'Permanent deletion is restricted exclusively to Super Administrators.' }
        ]}
      />

      <section>
        <ArchiveListClient forms={archivedForms} userRole={session.role} />
      </section>
    </div>
  );
}
