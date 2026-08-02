'use client';

import { useState } from 'react';
import { restoreForm, deleteFormPermanently } from '../forms/actions';

type ArchivedForm = {
  id: string;
  title: string;
  academicYear?: string | null;
  semester?: string | null;
  createdAt: Date;
  archivedAt?: Date | null;
  archivedBy?: string | null;
  createdBy?: string | null;
  event: { name: string };
  _count: { Questions: number; Responses: number };
};

export default function ArchiveListClient({
  forms,
  userRole,
}: {
  forms: ArchivedForm[];
  userRole: string;
}) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleRestore = async (id: string, title: string) => {
    if (!confirm(`Restore form "${title}" to active list?`)) return;
    setLoadingId(id);
    try {
      await restoreForm(id);
      window.location.reload();
    } catch {
      alert('Failed to restore form.');
      setLoadingId(null);
    }
  };

  const handlePermanentDelete = async (id: string, title: string) => {
    if (!confirm(`PERMANENTLY delete "${title}"? This cannot be undone!`)) return;
    setLoadingId(id);
    try {
      await deleteFormPermanently(id);
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to permanently delete form.');
      setLoadingId(null);
    }
  };

  if (forms.length === 0) {
    return (
      <div style={{
        padding: '3rem',
        textAlign: 'center',
        background: '#FFFFFF',
        borderRadius: '12px',
        border: '2px dashed #CBD5E1',
        color: '#64748B'
      }}>
        <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>🗑️</span>
        <strong style={{ fontSize: '1.2rem', color: '#1E293B', display: 'block' }}>Trash / Archive is empty</strong>
        <p style={{ margin: '0.25rem 0 0', fontSize: '1rem' }}>Archived forms and inactive records will appear here.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {forms.map((form) => {
        const isLoading = loadingId === form.id;
        return (
          <div
            key={form.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '1.5rem',
              alignItems: 'center',
              border: '2px solid #CBD5E1',
              borderRadius: '12px',
              padding: '1.25rem 1.5rem',
              background: '#FFFFFF',
              opacity: isLoading ? 0.6 : 1,
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              flexWrap: 'wrap'
            }}
          >
            <div>
              <strong style={{ color: '#0F172A', fontSize: '1.2rem', fontFamily: 'Space Grotesk, sans-serif' }}>
                {form.title}
              </strong>
              <p style={{ color: '#475569', margin: '0.35rem 0 0.25rem', fontSize: '1.05rem' }}>
                {form.event.name} · <strong style={{ color: '#0055FF' }}>{form.academicYear || 'AY 2026–2027'} ({form.semester || 'First Semester'})</strong>
              </p>
              <p style={{ color: '#64748B', margin: 0, fontSize: '0.95rem' }}>
                Created: {new Date(form.createdAt).toLocaleDateString()} by {form.createdBy || 'Admin'}
                {form.archivedAt && ` · Archived: ${new Date(form.archivedAt).toLocaleDateString()} by ${form.archivedBy || 'System'}`}
              </p>
              <span style={{
                display: 'inline-block',
                marginTop: '0.5rem',
                padding: '0.2rem 0.6rem',
                borderRadius: '6px',
                background: '#FEF2F2',
                color: '#DC2626',
                fontWeight: 700,
                fontSize: '0.85rem'
              }}>
                Preserved Responses: {form._count.Responses} records
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button
                onClick={() => handleRestore(form.id, form.title)}
                disabled={isLoading}
                style={{
                  background: '#DCFCE7',
                  color: '#15803D',
                  border: '1.5px solid #86EFAC',
                  borderRadius: '8px',
                  padding: '0.6rem 1.15rem',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                ♻️ Restore Form
              </button>

              {userRole === 'SUPER_ADMIN' && (
                <button
                  onClick={() => handlePermanentDelete(form.id, form.title)}
                  disabled={isLoading}
                  style={{
                    background: '#FEF2F2',
                    color: '#DC2626',
                    border: '1.5px solid #FCA5A5',
                    borderRadius: '8px',
                    padding: '0.6rem 1.15rem',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  ❌ Permanent Delete
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
