import Link from 'next/link';

export default function Home() {
  return (
    <div className="page-wrapper">
      <main className="content-pane">
        <header className="nav-header">
          <div className="department-lockup">
            Computer Studies Dept.
          </div>
          <Link href="/admin/login" className="btn-secondary">
            System Admin
          </Link>
        </header>

        <section>
          <h1 className="hero-statement">
            Close the <br />
            Feedback <br />
            Loop.
          </h1>
          
          <p className="hero-context">
            A precision instrument for capturing, structuring, and analyzing stakeholder telemetry. Deploy forms instantly via QR. Monitor satisfaction metrics in real-time.
          </p>

          <div className="action-group">
            <Link href="/scan" className="btn-primary">
              Access Live Surveys
            </Link>
          </div>
        </section>
        
        <footer style={{ marginTop: '4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          System Version 1.0.0 — Continuous Accreditation
        </footer>
      </main>

      <aside className="visual-pane">
        {/* A highly specific, distinctive visual element: A glowing, scanning QR code interface representing the core interaction of the product */}
        <div className="qr-container">
          <div className="qr-corner qr-tl"></div>
          <div className="qr-corner qr-tr"></div>
          <div className="qr-corner qr-bl"></div>
          <div className="qr-corner qr-br"></div>
          <div className="scanning-line"></div>
          
          {/* Abstract SVG representation of a QR code */}
          <svg width="240" height="240" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="240" height="240" fill="white"/>
            {/* Top Left Target */}
            <rect x="20" y="20" width="60" height="60" stroke="#0B1120" strokeWidth="12"/>
            <rect x="36" y="36" width="28" height="28" fill="#0B1120"/>
            
            {/* Top Right Target */}
            <rect x="160" y="20" width="60" height="60" stroke="#0B1120" strokeWidth="12"/>
            <rect x="176" y="36" width="28" height="28" fill="#0B1120"/>
            
            {/* Bottom Left Target */}
            <rect x="20" y="160" width="60" height="60" stroke="#0B1120" strokeWidth="12"/>
            <rect x="36" y="176" width="28" height="28" fill="#0B1120"/>
            
            {/* Random Data Blocks */}
            <rect x="100" y="20" width="16" height="40" fill="#0B1120"/>
            <rect x="130" y="20" width="16" height="16" fill="#0B1120"/>
            <rect x="130" y="50" width="16" height="30" fill="#0055FF"/>
            
            <rect x="20" y="100" width="40" height="16" fill="#0B1120"/>
            <rect x="75" y="100" width="16" height="40" fill="#0055FF"/>
            <rect x="105" y="100" width="60" height="16" fill="#0B1120"/>
            <rect x="180" y="100" width="40" height="40" fill="#0B1120"/>
            
            <rect x="105" y="130" width="16" height="16" fill="#0B1120"/>
            <rect x="135" y="130" width="40" height="16" fill="#0055FF"/>
            
            <rect x="100" y="160" width="40" height="16" fill="#0B1120"/>
            <rect x="155" y="160" width="16" height="60" fill="#0B1120"/>
            <rect x="185" y="160" width="35" height="16" fill="#0B1120"/>
            
            <rect x="100" y="190" width="16" height="30" fill="#0055FF"/>
            <rect x="130" y="190" width="16" height="30" fill="#0B1120"/>
            <rect x="185" y="190" width="35" height="30" fill="#0B1120"/>
          </svg>
        </div>
      </aside>
    </div>
  );
}
