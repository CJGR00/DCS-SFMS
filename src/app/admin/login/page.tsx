'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed.');
        setLoading(false);
        return;
      }

      router.push('/admin/dashboard');
    } catch {
      setError('An unexpected error occurred.');
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '1rem 1.15rem',
    borderRadius: '10px',
    border: '2px solid #CBD5E1',
    fontFamily: 'Inter, sans-serif',
    fontSize: '1.1rem',
    color: '#0F172A',
    outline: 'none',
    boxSizing: 'border-box'
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexWrap: 'wrap',
      background: '#F8FAFC',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Left system description pane (Req #5 - Removed large QR design) */}
      <div style={{
        flex: '1 1 450px',
        background: 'linear-gradient(135deg, #0B1120 0%, #1E293B 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '4rem 3.5rem',
        color: '#FFFFFF'
      }}>
        <div style={{ maxWidth: '520px' }}>
          <span style={{
            display: 'inline-block',
            padding: '0.4rem 0.9rem',
            borderRadius: '20px',
            background: 'rgba(0, 102, 51, 0.3)',
            border: '1px solid #006633',
            color: '#4ADE80',
            fontWeight: 700,
            fontSize: '0.85rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '1.5rem'
          }}>
            System Information
          </span>

          <h1 style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '2.5rem',
            lineHeight: 1.2,
            marginBottom: '1.5rem',
            fontWeight: 800
          }}>
            DCS Stakeholder Feedback Management System
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: '#E2E8F0', fontSize: '1.1rem', lineHeight: 1.6 }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <strong style={{ color: '#38BDF8', display: 'block', fontSize: '1.15rem', marginBottom: '0.25rem' }}>
                What is the System?
              </strong>
              An official digital feedback collection platform tailored for Cavite State University - Imus Campus.
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <strong style={{ color: '#38BDF8', display: 'block', fontSize: '1.15rem', marginBottom: '0.25rem' }}>
                Main Purpose
              </strong>
              Captures structured survey telemetry, automatically tracks satisfaction scores, and generates accreditation reports.
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <strong style={{ color: '#38BDF8', display: 'block', fontSize: '1.15rem', marginBottom: '0.25rem' }}>
                Who Uses the System?
              </strong>
              Department Administrators, Quality Assurance Officers, and Department Heads.
            </div>
          </div>
        </div>
      </div>

      {/* Right primary login form */}
      <div style={{
        flex: '1 1 400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 2rem',
        background: '#FFFFFF'
      }}>
        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '420px' }}>
          <Link href="/" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: '#64748B',
            textDecoration: 'none',
            fontSize: '1rem',
            fontWeight: 600,
            marginBottom: '2rem'
          }}>
            ← Back to Landing Page
          </Link>

          <h2 style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '2.2rem',
            fontWeight: 800,
            color: '#0F172A',
            marginBottom: '0.5rem'
          }}>
            Sign in to Portal
          </h2>
          <p style={{ color: '#64748B', marginBottom: '2rem', fontSize: '1.1rem' }}>
            Enter your admin credentials to manage forms and view analytics.
          </p>

          {error && (
            <div role="alert" style={{
              background: '#FEF2F2',
              color: '#DC2626',
              padding: '1rem 1.25rem',
              borderRadius: '10px',
              marginBottom: '1.75rem',
              fontSize: '1.05rem',
              fontWeight: 600,
              border: '2px solid #FCA5A5'
            }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: 700, color: '#1E293B', fontSize: '1.1rem' }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sfms.local"
              required
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.6rem', fontWeight: 700, color: '#1E293B', fontSize: '1.1rem' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              background: loading ? '#94A3B8' : '#0055FF',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '1.15rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s'
            }}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
