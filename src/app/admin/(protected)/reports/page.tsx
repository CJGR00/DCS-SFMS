import PageGuideNote from '@/components/PageGuideNote';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ReportsClient from './ReportsClient';

export default async function ReportsPage() {
  const session = await requireAuth();

  // Find all approved report requests for this user (if not Super Admin)
  const approvedRequests = session.role === 'SUPER_ADMIN' ? [] : await prisma.reportRequest.findMany({
    where: {
      requestedBy: session.userId,
      status: 'APPROVED',
    },
    select: { reportType: true },
  });

  const approvedSet = new Set(approvedRequests.map(r => r.reportType));
  const isSuperAdmin = session.role === 'SUPER_ADMIN';
  const canDownloadSummary = isSuperAdmin || approvedSet.has('Summary Report');
  const canDownloadDetailed = isSuperAdmin || approvedSet.has('Detailed Response Export');

  // Load all ACTIVE forms for the form selector
  const activeForms = await prisma.surveyForm.findMany({
    where: { status: 'ACTIVE' },
    include: { event: true },
    orderBy: { createdAt: 'desc' },
  });

  const formOptions = activeForms.map(f => ({
    id: f.id,
    label: `${f.title} — ${f.event.name} (${f.academicYear ?? ''} ${f.semester ?? ''})`,
  }));

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#0055FF', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>REPORTING & EXPORT</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>Export Feedback Reports</h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>Download PDF, Excel, or CSV reports for departmental quality assurance, accreditation, and administrative review.</p>
      </header>

      <PageGuideNote
        pageTitle="Reports & Exports"
        overview="The Reports page generates formatted downloadable documents summarizing stakeholder responses. Select the active survey form to generate reports for that specific form."
        steps={[
          { title: 'Select Active Form', description: 'Choose which active survey form to generate the report for.' },
          { title: 'Choose Format', description: 'Download as PDF (official format), Excel, or CSV.' },
          ...(isSuperAdmin ? [] : [{ title: 'Approval Required', description: 'Non-super admin roles must have an approved request before downloading.' }]),
        ]}
      />

      <ReportsClient
        formOptions={formOptions}
        canDownloadSummary={canDownloadSummary}
        canDownloadDetailed={canDownloadDetailed}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  );
}
