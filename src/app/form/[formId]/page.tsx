import { PrismaClient } from '@prisma/client';
import { notFound } from 'next/navigation';
import FormClient from './FormClient';

const prisma = new PrismaClient();

export default async function FormPage({ params }: { params: Promise<{ formId: string }> }) {
  const resolvedParams = await params;
  const form = await prisma.surveyForm.findUnique({
    where: { id: resolvedParams.formId },
    include: {
      Questions: {
        orderBy: { order: 'asc' }
      },
      event: {
        include: {
          stakeholderCategory: true
        }
      }
    }
  });

  if (!form) {
    notFound();
  }

  // Fetch all stakeholder categories for the client type dropdown
  const categories = await prisma.stakeholderCategory.findMany({
    orderBy: { name: 'asc' }
  });

  // Generate a stable control number for this form and calendar day.
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const controlNumber = `SFMS-${dateStr}-${form.id.slice(-6).toUpperCase()}`;

  return (
    <div style={{ minHeight: '100vh', padding: '4vw', backgroundColor: '#f8fafc' }}>
      <main style={{ maxWidth: '800px', margin: '0 auto', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', padding: '3rem' }}>
        
        {/* Header with Control Number */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'Space Grotesk', fontSize: '2rem', marginBottom: '0.25rem', color: '#0055FF' }}>
              {form.title}
            </h1>
            <p style={{ color: '#596A83' }}>
              Event: {form.event.name}
            </p>
          </div>
          <div style={{ 
            background: '#0055FF', 
            color: 'white', 
            padding: '0.75rem 1.25rem', 
            borderRadius: '8px', 
            fontFamily: 'Space Grotesk', 
            fontWeight: 600, 
            fontSize: '0.9rem',
            textAlign: 'right',
            lineHeight: 1.4
          }}>
            <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 400, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Control No.</span>
            {controlNumber}
          </div>
        </div>

        <div style={{ borderBottom: '1px solid #e2e8f0', marginBottom: '2rem' }} />

        <FormClient 
          form={form} 
          categories={categories.map(c => ({ id: c.id, name: c.name }))} 
        />
      </main>
    </div>
  );
}
