'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
}

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: 'D', roles: ['ADMIN', 'DEPT_HEAD', 'QA_OFFICER'] },
  { href: '/admin/forms', label: 'Forms', icon: 'F', roles: ['ADMIN'] },
  { href: '/admin/qr-codes', label: 'QR Codes', icon: 'Q', roles: ['ADMIN'] },
  { href: '/admin/reports', label: 'Reports', icon: 'R', roles: ['ADMIN', 'DEPT_HEAD', 'QA_OFFICER'] },
];

export default function AdminLayoutClient({ session, children }: { session: SessionPayload; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const availableNavItems = navItems.filter((item) => item.roles.includes(session.role));

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      <aside style={{
        width: '260px',
        background: '#0B1120',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 0',
        flexShrink: 0,
      }}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2.5rem' }}>
          <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.5rem', color: '#fff', margin: 0 }}>SFMS</h2>
          <p style={{ fontSize: '0.75rem', color: '#596A83', marginTop: '0.25rem' }}>Feedback Management</p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0 0.75rem' }}>
          {availableNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive ? '#fff' : '#94a3b8',
                  background: isActive ? '#0055FF' : 'transparent',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '0.95rem',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: '0.8rem', width: '1.5rem', textAlign: 'center', fontWeight: 700 }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '1.5rem 1.5rem 0', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ fontSize: '0.9rem', fontWeight: 500, color: '#f8fafc', marginBottom: '0.25rem' }}>{session.name}</p>
          <p style={{ fontSize: '0.75rem', color: '#596A83', marginBottom: '1rem' }}>{session.role}</p>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '0.6rem',
              background: 'rgba(255,255,255,0.05)',
              color: '#94a3b8',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.85rem',
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: '2rem 3rem', overflowY: 'auto' }}>
        {children}
      </main>
    </div>
  );
}
