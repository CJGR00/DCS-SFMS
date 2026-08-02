import FormBuilder from './FormBuilder';
import FormListClient from './FormListClient';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import PageGuideNote from '@/components/PageGuideNote';

export default async function FormsPage() {
  const session = await requireAuth();
  if (!['SUPER_ADMIN', 'ADMIN'].includes(session.role)) {
    redirect('/admin/dashboard');
  }

  const [categories, forms] = await Promise.all([
    prisma.stakeholderCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.surveyForm.findMany({
      where: { status: { not: 'ARCHIVED' } },
      include: { event: true, _count: { select: { Questions: true, Responses: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#0055FF', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>FORM MANAGEMENT</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>Create & Manage Feedback Forms</h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>Set up events, define target stakeholder audiences, and publish tailored questionnaires.</p>
      </header>

      {/* Interactive System Guide Tutorial Note */}
      <PageGuideNote
        pageTitle="Form Management"
        overview="Form Management allows Administrators to create custom survey questionnaires linked to specific campus events and stakeholder categories."
        steps={[
          { title: 'Create Event & Form Title', description: 'Enter the event name, department office, and select the target stakeholder category.' },
          { title: 'Define Questions & Rating Scales', description: 'Add 5-point Likert ratings, multiple-choice items, or open text feedback questions.' },
          { title: 'Publish & Version Control', description: 'Toggle forms between ACTIVE and CLOSED status to control response collection.' }
        ]}
      />

      <FormBuilder categories={categories} />
      <section>
        <h2 style={{ color: '#0F172A', fontSize: '1.4rem', marginBottom: '1.25rem', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>Existing Survey Forms</h2>
        <FormListClient forms={forms} />
      </section>
    </div>
  );
}
