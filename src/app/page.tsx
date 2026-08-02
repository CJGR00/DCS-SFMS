import Link from 'next/link';

export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0B1120 0%, #1E293B 100%)',
      color: '#FFFFFF',
      fontFamily: 'Inter, system-ui, sans-serif',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header (Admin Login Button Removed - Req #4) */}
      <header style={{
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        padding: '2rem 1.5rem',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #006633, #008844)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 900, fontSize: '1.2rem', color: '#FFF'
          }}>
            CS
          </div>
          <div>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '0.02em', display: 'block', color: '#F8FAFC' }}>
              CvSU — Imus Campus
            </span>
            <span style={{ fontSize: '0.85rem', color: '#94A3B8', fontWeight: 500 }}>
              Department of Computer Studies
            </span>
          </div>
        </div>
      </header>

      {/* Hero Body */}
      <main style={{
        flex: 1,
        maxWidth: '1000px',
        width: '100%',
        margin: '0 auto',
        padding: '3rem 1.5rem 5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center'
      }}>
        <span style={{
          display: 'inline-block',
          padding: '0.4rem 1rem',
          borderRadius: '20px',
          background: 'rgba(0, 102, 51, 0.25)',
          border: '1px solid #006633',
          color: '#4ADE80',
          fontWeight: 700,
          fontSize: '0.9rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: '1.5rem'
        }}>
          CvSU HRDO-QF-07 Compliant System
        </span>

        {/* Large Prominent System Title (Req #4) */}
        <h1 style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontSize: 'clamp(2.5rem, 6vw, 4.2rem)',
          fontWeight: 900,
          lineHeight: 1.15,
          color: '#FFFFFF',
          margin: '0 0 1.5rem',
          letterSpacing: '-0.03em'
        }}>
          Stakeholder Feedback <br />
          <span style={{ color: '#38BDF8' }}>Management System</span>
        </h1>

        <p style={{
          maxWidth: '680px',
          fontSize: '1.2rem',
          lineHeight: 1.7,
          color: '#94A3B8',
          margin: '0 0 3rem'
        }}>
          A streamlined digital platform designed for capturing, structuring, and analyzing stakeholder telemetry. Deploy instant feedback surveys via QR code and track satisfaction metrics in real-time.
        </p>

        {/* Minimal Non-Dominant QR Code Preview Section (Req #4) */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '1.5rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          flexWrap: 'nowrap',
          justifyContent: 'center',
          maxWidth: '500px',
          margin: '0 auto 2.5rem'
        }}>
          {/* Small 60px icon QR */}
          <div style={{
            width: '64px',
            height: '64px',
            background: '#FFFFFF',
            borderRadius: '10px',
            padding: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <svg width="52" height="52" viewBox="0 0 240 240" fill="none">
              <rect width="240" height="240" fill="white"/>
              <rect x="20" y="20" width="60" height="60" stroke="#0B1120" strokeWidth="12"/>
              <rect x="36" y="36" width="28" height="28" fill="#0B1120"/>
              <rect x="160" y="20" width="60" height="60" stroke="#0B1120" strokeWidth="12"/>
              <rect x="176" y="36" width="28" height="28" fill="#0B1120"/>
              <rect x="20" y="160" width="60" height="60" stroke="#0B1120" strokeWidth="12"/>
              <rect x="36" y="176" width="28" height="28" fill="#0B1120"/>
              <rect x="100" y="20" width="16" height="40" fill="#0B1120"/>
              <rect x="130" y="50" width="16" height="30" fill="#0055FF"/>
              <rect x="105" y="100" width="60" height="16" fill="#0B1120"/>
            </svg>
          </div>
          <div style={{ textAlign: 'left' }}>
            <strong style={{ display: 'block', fontSize: '1.1rem', color: '#F8FAFC' }}>
              Instant Mobile QR Access
            </strong>
            <span style={{ fontSize: '0.95rem', color: '#94A3B8' }}>
              Scan event QR codes with any smartphone camera to answer.
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link
            href="/admin/login"
            style={{
              padding: '1rem 2rem',
              borderRadius: '12px',
              background: '#0055FF',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '1.1rem',
              textDecoration: 'none',
              fontFamily: 'Space Grotesk, sans-serif'
            }}
          >
            Access Admin Portal
          </Link>
          <Link
            href="/admin/login"
            style={{
              padding: '1rem 2rem',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#E2E8F0',
              fontWeight: 700,
              fontSize: '1.1rem',
              textDecoration: 'none',
              fontFamily: 'Space Grotesk, sans-serif'
            }}
          >
            System Info
          </Link>
        </div>
      </main>

      {/* Clean Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.1)',
        padding: '1.5rem',
        textAlign: 'center',
        fontSize: '0.95rem',
        color: '#64748B'
      }}>
        Department of Computer Studies · Cavite State University - Imus Campus © 2026
      </footer>
    </div>
  );
}
