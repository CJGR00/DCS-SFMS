'use client';

import { useState } from 'react';

interface GuideStep {
  title: string;
  description: string;
}

interface PageGuideNoteProps {
  pageTitle: string;
  overview: string;
  steps: GuideStep[];
}

export default function PageGuideNote({ pageTitle, overview, steps }: PageGuideNoteProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{
      background: '#F8FAFC',
      border: '2px solid #CBD5E1',
      borderRadius: '12px',
      marginBottom: '1.5rem',
      overflow: 'hidden',
      transition: 'all 0.2s ease',
      boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
    }}>
      {/* Clickable Header Bar */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '0.85rem 1.25rem',
          background: isOpen ? '#EFF6FF' : '#F8FAFC',
          border: 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          fontFamily: 'Space Grotesk, sans-serif',
          textAlign: 'left',
          gap: '1rem',
          transition: 'background 0.15s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.2rem' }}>💡</span>
          <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1E293B' }}>
            System Guide: <span style={{ color: '#0055FF' }}>How {pageTitle} Works</span>
          </span>
          <span style={{
            fontSize: '0.8rem',
            background: isOpen ? '#DBEAFE' : '#E2E8F0',
            color: isOpen ? '#1D4ED8' : '#475569',
            padding: '0.2rem 0.6rem',
            borderRadius: '12px',
            fontWeight: 600
          }}>
            {isOpen ? 'Click to minimize' : 'Click to read guide'}
          </span>
        </div>
        <span style={{
          fontSize: '1.2rem',
          color: '#64748B',
          fontWeight: 700,
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease'
        }}>
          ▼
        </span>
      </button>

      {/* Expanded Content Body */}
      {isOpen && (
        <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid #E2E8F0', background: '#FFFFFF' }}>
          <p style={{ margin: '0 0 1rem 0', color: '#334155', fontSize: '1rem', lineHeight: 1.6 }}>
            {overview}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {steps.map((step, idx) => (
              <div key={idx} style={{
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '0.85rem 1rem'
              }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0055FF', marginBottom: '0.25rem' }}>
                  Step {idx + 1}: {step.title}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
                  {step.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
