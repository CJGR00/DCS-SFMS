import FormBuilder from './FormBuilder';
import FormListClient from './FormListClient';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function FormsPage() {
  const session = await requireAuth();
  if (session.role !== 'ADMIN') {
    redirect('/admin/dashboard');
  }

  const [categories, forms] = await Promise.all([
    prisma.stakeholderCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.surveyForm.findMany({
      include: { event: true, _count: { select: { Questions: true, Responses: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', display: 'grid', gap: '2rem' }}>
      <header>
        <p style={{ color: '#0055ff', fontWeight: 700, margin: 0 }}>FORM MANAGEMENT</p>
        <h1 style={{ fontSize: '2rem', color: '#0f172a', margin: '0.35rem 0' }}>Create and manage feedback forms</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Set up an event, define its audience, and publish a tailored questionnaire.</p>
      </header>
      <FormBuilder categories={categories} />
      <section>
        <h2 style={{ color: '#0f172a', fontSize: '1.25rem', marginBottom: '1rem' }}>Existing forms</h2>
        <FormListClient forms={forms} />
      </section>
    </div>
  );
}
