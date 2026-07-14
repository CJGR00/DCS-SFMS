import { PrismaClient } from '@prisma/client';
import Link from 'next/link';

const prisma = new PrismaClient();

export default async function ScanPage() {
  const activeForms = await prisma.surveyForm.findMany({
    where: { status: 'ACTIVE' },
    include: { event: true }
  });

  return (
    <div className="page-wrapper" style={{ minHeight: '100vh', padding: '4vw' }}>
      <main style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <h1 className="hero-statement" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          Active Surveys
        </h1>
        <p className="hero-context" style={{ marginBottom: '3rem' }}>
          Select a survey below to participate. In a production environment, this page would act as a QR code scanner or you would access the specific survey link directly via QR code.
        </p>

        <div className="action-group" style={{ display: 'grid', gap: '1rem' }}>
          {activeForms.length === 0 ? (
            <div style={{ padding: '2rem', border: '1px dashed var(--border-subtle)', borderRadius: '12px', textAlign: 'center' }}>
              No active surveys found.
            </div>
          ) : (
            activeForms.map(form => (
              <Link 
                key={form.id} 
                href={`/form/${form.id}`}
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  padding: '1.5rem', 
                  border: '1px solid var(--border-subtle)', 
                  borderRadius: '12px', 
                  textDecoration: 'none', 
                  color: 'inherit',
                  transition: 'border-color 0.2s, box-shadow 0.2s'
                }}
                className="feature-card"
              >
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'Space Grotesk' }}>{form.title}</h3>
                <p style={{ color: 'var(--text-muted)' }}>Event: {form.event.name}</p>
              </Link>
            ))
          )}
        </div>
        
        <div style={{ marginTop: '3rem' }}>
          <Link href="/" className="btn-secondary" style={{ borderBottom: 'none' }}>
            ← Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
}
