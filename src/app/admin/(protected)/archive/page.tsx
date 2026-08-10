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
    <div className="content-wrap" style={{ display: 'grid', gap: '1.75rem' }}>
      <header className="rise">
        <span className="num-label">04 — trash / archive</span>
        <h1 className="page-title" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)' }}>Archived Survey Forms</h1>
        <p className="page-desc">View, manage, and restore archived feedback forms while preserving historical survey responses.</p>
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

      <section className="rise rise-1">
        <ArchiveListClient forms={archivedForms} userRole={session.role} />
      </section>
    </div>
  );
}