'use client';

import { useState } from 'react';
import Link from 'next/link';

type FormOption = { id: string; label: string };

export default function ReportsClient({
  formOptions,
  canDownloadSummary,
  canDownloadDetailed,
  isSuperAdmin,
}: {
  formOptions: FormOption[];
  canDownloadSummary: boolean;
  canDownloadDetailed: boolean;
  isSuperAdmin: boolean;
}) {
  const [selectedFormId, setSelectedFormId] = useState(formOptions[0]?.id ?? '');

  const reportTypes = [
    {
      id: 'summary',
      dbType: 'Summary Report',
      label: 'Summary of Results — Stakeholder Feedback Form',
      description:
        'Official Cavite State University summary report formatted to match the DCS Stakeholder Feedback form: satisfaction ratings per area of concern, demographic breakdown, and signature block.',
      canDownload: canDownloadSummary,
    },
    {
      id: 'stakeholder',
      dbType: 'Detailed Response Export',
      label: 'Detailed Stakeholder Response Report',
      description:
        'Individual response records per respondent, replicating the exact feedback form layout with checkmarked answers for each area of concern.',
      canDownload: canDownloadDetailed,
    },
  ];

  const formats = ['pdf', 'xlsx', 'csv'];

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Form Selector */}
      <div style={{
        background: '#EFF6FF',
        border: '2px solid #93C5FD',
        borderRadius: '12px',
        padding: '1.25rem 1.5rem',
      }}>
        <label style={{ display: 'block', fontSize: '1.1rem', fontWeight: 700, color: '#1E3A8A', marginBottom: '0.6rem' }}>
          📋 Select Active Survey Form to Report On:
        </label>
        {formOptions.length === 0 ? (
          <p style={{ color: '#DC2626', fontWeight: 700 }}>
            ⚠️ No active forms found. Activate a survey form first before generating reports.
          </p>
        ) : (
          <select
            value={selectedFormId}
            onChange={e => setSelectedFormId(e.target.value)}
            style={{
              width: '100%',
              border: '2px solid #3B82F6',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              fontSize: '1.05rem',
              background: '#FFFFFF',
              color: '#0F172A',
              fontWeight: 600,
            }}
          >
            {formOptions.map(f => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        )}
      </div>

      {/* Report Cards */}
      <section style={{ display: 'grid', gap: '1.25rem' }}>
        {reportTypes.map(report => (
          <article key={report.id} style={{
            background: '#FFFFFF',
            border: '2px solid #E2E8F0',
            borderRadius: '14px',
            padding: '1.75rem',
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'center',
            flexWrap: 'wrap',
            boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
          }}>
            <div style={{ flex: '1 1 400px' }}>
              <h2 style={{ color: '#0F172A', fontSize: '1.35rem', margin: '0 0 0.5rem', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
                {report.label}
              </h2>
              <p style={{ color: '#475569', margin: 0, fontSize: '1.05rem', lineHeight: 1.5 }}>
                {report.description}
              </p>
              {!report.canDownload && (
                <p style={{ color: '#D97706', margin: '0.5rem 0 0', fontWeight: 700, fontSize: '0.95rem' }}>
                  ⚠️ Download Locked. Request approval in the{' '}
                  <Link href="/admin/report-requests" style={{ textDecoration: 'underline' }}>Report Approvals</Link> section.
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {formats.map(format => {
                if (report.canDownload && selectedFormId) {
                  return (
                    <a
                      key={format}
                      href={`/api/reports/${report.id}?format=${format}&formId=${selectedFormId}`}
                      style={buttonStyle}
                    >
                      Export {format.toUpperCase()}
                    </a>
                  );
                } else {
                  return (
                    <span key={format} style={disabledButtonStyle}>
                      Export {format.toUpperCase()}
                    </span>
                  );
                }
              })}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  border: '2px solid #0055FF',
  borderRadius: '8px',
  padding: '0.75rem 1.25rem',
  background: '#0055FF',
  color: '#FFFFFF',
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: '1rem',
  transition: 'all 0.15s ease',
  display: 'inline-block',
};

const disabledButtonStyle: React.CSSProperties = {
  border: '2px solid #CBD5E1',
  borderRadius: '8px',
  padding: '0.75rem 1.25rem',
  background: '#F1F5F9',
  color: '#94A3B8',
  fontWeight: 700,
  fontSize: '1rem',
  cursor: 'not-allowed',
  display: 'inline-block',
};
