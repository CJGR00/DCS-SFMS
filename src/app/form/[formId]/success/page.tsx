import Link from 'next/link';

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ ctrl?: string }> }) {
  const params = await searchParams;
  const controlNumber = params.ctrl || 'SFMS-PENDING';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4vw', backgroundColor: '#f8fafc' }}>
      <main style={{ maxWidth: '600px', width: '100%', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', padding: '4rem', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#E5F0FF', color: '#0055FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
          <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 style={{ fontFamily: 'Space Grotesk', fontSize: '2.5rem', marginBottom: '1rem', color: '#0055FF' }}>
          Thank You!
        </h1>

        <p style={{ color: '#596A83', marginBottom: '2rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
          Your feedback has been successfully submitted. Your insights help us continuously improve our services.
        </p>

        {/* Unique Control Number Panel */}
        <div style={{
          background: '#f1f5f9',
          border: '1px dashed #cbd5e1',
          borderRadius: '8px',
          padding: '1.25rem',
          marginBottom: '3rem',
          display: 'inline-block',
          width: '100%',
          maxWidth: '360px',
        }}>
          <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
            Submission Control Number
          </span>
          <strong style={{ display: 'block', fontSize: '1.25rem', color: '#0f172a', fontFamily: 'Space Grotesk', letterSpacing: '0.02em' }}>
            {controlNumber}
          </strong>
        </div>

        <Link href="/" style={{
          display: 'inline-block',
          background: '#0055FF',
          color: 'white',
          padding: '1rem 2rem',
          borderRadius: '8px',
          fontFamily: 'Space Grotesk',
          fontWeight: 600,
          textDecoration: 'none'
        }}>
          Return to Home
        </Link>
      </main>
    </div>
  );
}
