import Link from 'next/link';
import FormBuilder from './FormBuilder';
import { prisma } from '@/lib/prisma';

export default async function FormsPage() {
  const [categories, forms] = await Promise.all([
    prisma.stakeholderCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.surveyForm.findMany({
      include: { event: true, _count: { select: { Questions: true, Responses: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', display: 'grid', gap: '2rem' }}>
      <header><p style={{ color: '#0055ff', fontWeight: 700, margin: 0 }}>FORM MANAGEMENT</p><h1 style={{ fontSize: '2rem', color: '#0f172a', margin: '0.35rem 0' }}>Create and manage feedback forms</h1><p style={{ color: '#64748b', margin: 0 }}>Set up an event, define its audience, and publish a tailored questionnaire.</p></header>
      <FormBuilder categories={categories} />
      <section><h2 style={{ color: '#0f172a', fontSize: '1.25rem' }}>Existing forms</h2><div style={{ display: 'grid', gap: '0.75rem' }}>{forms.length === 0 ? <p style={{ color: '#64748b' }}>No forms have been created yet.</p> : forms.map((form) => <Link key={form.id} href={`/form/${form.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem 1.25rem', background: '#fff', color: 'inherit', textDecoration: 'none' }}><div><strong>{form.title}</strong><p style={{ color: '#64748b', margin: '0.35rem 0 0', fontSize: '0.9rem' }}>{form.event.name} · {form._count.Questions} questions · {form._count.Responses} responses</p></div><span style={{ color: form.status === 'ACTIVE' ? '#15803d' : '#64748b', fontWeight: 700, fontSize: '0.8rem' }}>{form.status}</span></Link>)}</div></section>
    </div>
  );
}
