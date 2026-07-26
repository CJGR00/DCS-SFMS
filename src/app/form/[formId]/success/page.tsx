import Link from 'next/link';

export default async function SuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ formId: string }>;
  searchParams: Promise<{ ctrl?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const controlNumber = resolvedSearchParams.ctrl || 'SFMS-SUBMITTED';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4vw', backgroundColor: '#f8fafc' }}>
      <main style={{ maxWidth: '600px', width: '100%', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', padding: '3.5rem 2.5rem', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', border: '1px solid #a7f3d0' }}>
          <svg width="44" height="44" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '2.25rem', marginBottom: '0.75rem', color: '#0f172a' }}>
          Thank You for Submitting!
        </h1>

        <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '1.05rem', lineHeight: 1.6 }}>
          Your feedback has been successfully recorded. Your insights help us continuously improve our services.
        </p>

        {/* Unique Control Number Panel */}
        <div style={{
          background: '#f8fafc',
          border: '1px dashed #cbd5e1',
          borderRadius: '10px',
          padding: '1.25rem',
          marginBottom: '2.5rem',
          display: 'inline-block',
          width: '100%',
        }}>
          <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
            Submission Control Number
          </span>
          <strong style={{ display: 'block', fontSize: '1.35rem', color: '#0055FF', fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.02em' }}>
            {controlNumber}
          </strong>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
          <p style={{ fontWeight: 600, color: '#0f172a', marginBottom: '1.25rem', fontSize: '1.05rem' }}>
            Would you like to submit another response?
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href={`/form/${resolvedParams.formId}`}
              style={{
                flex: '1',
                minWidth: '140px',
                background: '#0055FF',
                color: 'white',
                padding: '0.85rem 1.5rem',
                borderRadius: '8px',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 600,
                textDecoration: 'none',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0, 85, 255, 0.25)',
              }}
            >
              Yes, Submit Another
            </Link>

            <Link
              href="/"
              style={{
                flex: '1',
                minWidth: '140px',
                background: '#f1f5f9',
                color: '#475569',
                padding: '0.85rem 1.5rem',
                borderRadius: '8px',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 600,
                textDecoration: 'none',
                textAlign: 'center',
                border: '1px solid #cbd5e1',
              }}
            >
              No, Exit
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
