import PageGuideNote from '@/components/PageGuideNote';

export default function CreditsPage() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'grid', gap: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#0055FF', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>SYSTEM CREDITS</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
          Credits & Authorship
        </h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>
          Official development team behind the Stakeholder Feedback Management System.
        </p>
      </header>

      <PageGuideNote
        pageTitle="Credits"
        overview="This system is developed as an institutional tool for Cavite State University - Imus Campus to manage stakeholders' feedback in compliance with official HRDO requirements."
        steps={[
          { title: 'Preserve Credits', description: 'Development attributes are officially assigned to the department engineering team.' }
        ]}
      />

      <section style={{
        background: '#FFFFFF',
        border: '2px solid #E2E8F0',
        borderRadius: '16px',
        padding: '3rem 2.5rem',
        boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2rem'
      }}>
        {/* Department Shield Symbol */}
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #006633, #008844)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#FFFFFF', fontWeight: 900, fontSize: '2rem',
          boxShadow: '0 8px 24px rgba(0,102,51,0.2)'
        }}>
          CvSU
        </div>

        <div>
          <h2 style={{ fontSize: '1.5rem', color: '#0F172A', margin: '0 0 0.5rem', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
            Prepared by:
          </h2>
          <div style={{ display: 'grid', gap: '0.5rem', margin: '1.5rem 0' }}>
            <strong style={{ fontSize: '1.4rem', color: '#1E293B', display: 'block' }}>Gabriel Grajo</strong>
            <strong style={{ fontSize: '1.4rem', color: '#1E293B', display: 'block' }}>Christian Remulla</strong>
            <strong style={{ fontSize: '1.4rem', color: '#1E293B', display: 'block' }}>Jeremy Sanchez</strong>
          </div>

          <div style={{ borderTop: '2px solid #E2E8F0', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#006633', margin: 0, fontWeight: 700 }}>
              Department of Computer Studies
            </h3>
            <p style={{ color: '#64748B', fontSize: '1.05rem', margin: '0.35rem 0 0' }}>
              Cavite State University — Imus Campus
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
