'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useParams } from 'next/navigation';

function CheckmarkAnimation() {
  return (
    <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 2rem' }}>
      <style>{`
        @keyframes scaleIn {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes drawCheck {
          0% { stroke-dashoffset: 60; opacity: 0; }
          40% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes ripple {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes fadeSlideUp {
          0% { opacity: 0; transform: translateY(24px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-circle { animation: scaleIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .anim-check { stroke-dasharray: 60; animation: drawCheck 0.6s 0.35s ease forwards; }
        .anim-ripple { animation: ripple 1.2s 0.5s ease-out infinite; }
        .anim-slide-1 { animation: fadeSlideUp 0.5s 0.2s ease forwards; opacity: 0; }
        .anim-slide-2 { animation: fadeSlideUp 0.5s 0.4s ease forwards; opacity: 0; }
        .anim-slide-3 { animation: fadeSlideUp 0.5s 0.6s ease forwards; opacity: 0; }
        .anim-slide-4 { animation: fadeSlideUp 0.5s 0.8s ease forwards; opacity: 0; }
        .btn-answer-again:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,102,51,0.35) !important; }
        .btn-exit:hover { background: #E2E8F0 !important; }
        .btn-answer-again, .btn-exit { transition: all 0.2s ease !important; }
      `}</style>

      {/* Ripple ring */}
      <div className="anim-ripple" style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        border: '4px solid #10B981', pointerEvents: 'none'
      }} />

      {/* Green circle */}
      <div className="anim-circle" style={{
        width: '120px', height: '120px', borderRadius: '50%',
        background: 'linear-gradient(135deg, #059669, #10B981)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 12px 32px rgba(16, 185, 129, 0.35)',
        position: 'relative', zIndex: 1
      }}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path className="anim-check" d="M5 13l4 4L19 7" />
        </svg>
      </div>
    </div>
  );
}

export default function SuccessPageClient() {
  const searchParams = useSearchParams();
  const params = useParams();
  const formId = params.formId as string;
  const controlNumber = searchParams.get('ctrl') || 'SFMS-SUBMITTED';
  const [copied, setCopied] = useState(false);
  const [submittedAt, setSubmittedAt] = useState('');

  useEffect(() => {
    setSubmittedAt(new Date().toLocaleString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long',
      day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
    }));
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(controlNumber).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #F0FDF4 0%, #ECFDF5 35%, #EFF6FF 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.25rem',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      <main style={{
        maxWidth: '620px', width: '100%',
        background: '#FFFFFF',
        borderRadius: '24px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.04)',
        overflow: 'hidden'
      }}>

        {/* CvSU Green header strip */}
        <div style={{
          background: 'linear-gradient(135deg, #006633 0%, #008844 100%)',
          padding: '2rem 2.5rem 1.5rem',
          textAlign: 'center',
          position: 'relative'
        }}>
          {/* Decorative dots */}
          <div style={{ position: 'absolute', top: '16px', left: '16px', width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }} />
          <div style={{ position: 'absolute', top: '16px', right: '16px', width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }} />
          <div style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', width: '40px', height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.25)' }} />
          <p className="anim-slide-1" style={{ fontSize: '0.85rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)', margin: '0 0 0.3rem', fontWeight: 600 }}>
            Republic of the Philippines
          </p>
          <h2 className="anim-slide-1" style={{ fontSize: '1.2rem', fontWeight: 900, color: '#FFFFFF', margin: 0, fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '0.04em' }}>
            CAVITE STATE UNIVERSITY — IMUS CAMPUS
          </h2>
          <p className="anim-slide-1" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', margin: '0.3rem 0 0', fontWeight: 500 }}>
            Department of Computer Studies
          </p>
        </div>

        {/* Main content body */}
        <div style={{ padding: '2.5rem 2.5rem 2rem', textAlign: 'center' }}>

          {/* Animated checkmark */}
          <CheckmarkAnimation />

          <div className="anim-slide-2">
            <h1 style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '2.2rem', fontWeight: 900,
              color: '#0F172A', margin: '0 0 0.75rem',
              lineHeight: 1.15
            }}>
              Thank You!
            </h1>
            <p style={{ color: '#475569', fontSize: '1.15rem', lineHeight: 1.65, margin: '0 0 0.5rem' }}>
              Your feedback has been <strong style={{ color: '#059669' }}>successfully recorded</strong>.
            </p>
            <p style={{ color: '#64748B', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
              Your response helps Cavite State University — Imus Campus continuously improve the quality, timeliness, and efficiency of our services.
            </p>
          </div>

          {/* Control Number Card */}
          <div className="anim-slide-3" style={{
            background: 'linear-gradient(135deg, #F8FAFF 0%, #EFF6FF 100%)',
            border: '2px dashed #93C5FD',
            borderRadius: '14px',
            padding: '1.5rem',
            margin: '2rem 0',
            position: 'relative'
          }}>
            <span style={{
              display: 'block', fontSize: '0.8rem', fontWeight: 700,
              color: '#3B82F6', textTransform: 'uppercase',
              letterSpacing: '0.1em', marginBottom: '0.5rem'
            }}>
              📋 Submission Control Number
            </span>
            <strong style={{
              display: 'block', fontSize: '1.6rem',
              color: '#1D4ED8', fontFamily: 'Space Grotesk, sans-serif',
              letterSpacing: '0.04em', marginBottom: '0.75rem'
            }}>
              {controlNumber}
            </strong>
            {submittedAt && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', margin: '0 0 1rem' }}>
                <p style={{ fontSize: '0.95rem', color: '#059669', margin: 0, fontWeight: 700 }}>
                  📅 Date of Visit: <strong>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                </p>
                <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0, fontWeight: 500 }}>
                  🕐 Submitted at: {submittedAt}
                </p>
              </div>
            )}
            <button
              onClick={handleCopy}
              style={{
                padding: '0.55rem 1.25rem', borderRadius: '8px',
                border: '1.5px solid #93C5FD',
                background: copied ? '#DBEAFE' : '#FFFFFF',
                color: copied ? '#1D4ED8' : '#3B82F6',
                fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {copied ? '✓ Copied!' : 'Copy Control No.'}
            </button>
          </div>

          {/* Answer Again section */}
          <div className="anim-slide-4" style={{
            borderTop: '2px solid #F1F5F9',
            paddingTop: '1.75rem'
          }}>
            <p style={{ fontWeight: 700, color: '#0F172A', marginBottom: '0.5rem', fontSize: '1.2rem', fontFamily: 'Space Grotesk, sans-serif' }}>
              Would you like to answer again?
            </p>
            <p style={{ color: '#64748B', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              If you have additional feedback or a different purpose of visit, you may submit another response.
            </p>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                href={`/form/${formId}`}
                className="btn-answer-again"
                style={{
                  flex: '1', minWidth: '180px',
                  background: 'linear-gradient(135deg, #006633, #008844)',
                  color: '#FFFFFF',
                  padding: '1rem 1.75rem',
                  borderRadius: '12px',
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 700, fontSize: '1.1rem',
                  textDecoration: 'none', textAlign: 'center',
                  boxShadow: '0 4px 16px rgba(0,102,51,0.25)',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: '0.5rem'
                }}
              >
                ✏️ Yes, Answer Again
              </Link>

              <button
                className="btn-exit"
                onClick={() => window.close()}
                style={{
                  flex: '1', minWidth: '160px',
                  background: '#F8FAFC',
                  color: '#475569',
                  padding: '1rem 1.75rem',
                  borderRadius: '12px',
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 700, fontSize: '1.1rem',
                  border: '2px solid #E2E8F0',
                  cursor: 'pointer', textAlign: 'center',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: '0.5rem'
                }}
              >
                ✕ No, I'm Done
              </button>
            </div>
          </div>
        </div>

        {/* Footer bar */}
        <div style={{
          background: '#F8FAFC',
          borderTop: '1px solid #E2E8F0',
          padding: '1rem 2.5rem',
          textAlign: 'center',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '0.85rem', color: '#94A3B8', fontWeight: 500 }}>
            CvSU HRDO-QF-07 · Stakeholders&apos; Feedback Management System
          </span>
          <span style={{ color: '#CBD5E1', fontSize: '0.8rem' }}>|</span>
          <span style={{ fontSize: '0.85rem', color: '#94A3B8' }}>V01-2018-06-19</span>
        </div>
      </main>
    </div>
  );
}
