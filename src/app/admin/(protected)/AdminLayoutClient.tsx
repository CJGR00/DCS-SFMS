'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const availableNavItems = navItems.filter((item) => item.roles.includes(session.role));

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  return (
    <>
      <style>{`
        .admin-layout { display: flex; min-height: 100vh; background: #f8fafc; }
        .admin-sidebar {
          width: 300px;
          background: #0B1120;
          color: #f8fafc;
          display: flex;
          flex-direction: column;
          padding: 2rem 0;
          flex-shrink: 0;
          transition: transform 0.3s ease;
        }
        .admin-main { flex: 1; padding: 2rem 3rem; overflow-y: auto; }
        .hamburger-btn { display: none; }
        .sidebar-backdrop { display: none; }

        @media (max-width: 768px) {
          .hamburger-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            position: fixed;
            top: 1rem;
            left: 1rem;
            z-index: 1001;
            width: 44px;
            height: 44px;
            border-radius: 10px;
            border: 1px solid #e2e8f0;
            background: #fff;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            cursor: pointer;
            font-size: 1.4rem;
            color: #0B1120;
          }
          .admin-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            z-index: 1000;
            transform: translateX(-100%);
          }
          .admin-sidebar.open {
            transform: translateX(0);
          }
          .sidebar-backdrop {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.4);
            z-index: 999;
          }
          .sidebar-backdrop.open {
            display: block;
          }
          .admin-main {
            padding: 1rem;
            padding-top: 4.5rem;
          }
        }
      `}</style>

      <div className="admin-layout">
        {/* Hamburger button - mobile only */}
        <button
          className="hamburger-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle menu"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>

        {/* Backdrop - mobile only */}
        <div
          className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        {/* Sidebar */}
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div style={{ padding: '0 1.5rem', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.25rem', color: '#fff', margin: 0 }}>DCS Stakeholder Feedback Management System</h2>
            <p style={{ fontSize: '0.75rem', color: '#596A83', marginTop: '0.25rem' }}>Admin Dashboard</p>
          </div>

          <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0 0.75rem' }}>
            {availableNavItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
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

        <main className="admin-main">
          {children}
        </main>
      </div>
    </>
  );
}
