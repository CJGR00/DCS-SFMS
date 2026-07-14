import Link from 'next/link';

export default function SuccessPage() {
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
        <p style={{ color: '#596A83', marginBottom: '3rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
          Your feedback has been successfully submitted. Your insights help us continuously improve our services.
        </p>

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
