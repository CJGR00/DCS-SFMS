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
      <div className="card" style={{
        padding: '3rem',
        textAlign: 'center',
        border: 'var(--hairline)',
        borderStyle: 'dashed',
        color: 'var(--gray-500)',
        display: 'grid',
        gap: '0.35rem',
        justifyItems: 'center',
      }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem' }}>[ empty ]</span>
        <strong className="microlabel" style={{ color: 'var(--ink)', fontSize: '0.875rem' }}>Trash / Archive is empty</strong>
        <p style={{ margin: 0, fontSize: '0.875rem' }}>Archived forms and inactive records will appear here.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '0.6rem' }}>
      {forms.map((form) => {
        const isLoading = loadingId === form.id;
        return (
          <div
            key={form.id}
            className="card"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '1rem',
              alignItems: 'center',
              padding: '1.25rem',
              background: 'var(--bg)',
              opacity: isLoading ? 0.6 : 1,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong style={{ color: 'var(--ink)', fontSize: '1.05rem', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                {form.title}
              </strong>
              <p style={{ color: 'var(--gray-500)', margin: '0.35rem 0 0.25rem', fontSize: '0.9375rem' }}>
                {form.event.name} · <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>{form.academicYear || 'AY 2026–2027'} ({form.semester || 'First Semester'})</strong>
              </p>
              <p className="microlabel" style={{ color: 'var(--gray-500)', margin: 0, lineHeight: 1.7 }}>
                Created: {new Date(form.createdAt).toLocaleDateString()} by {form.createdBy || 'Admin'}
                {form.archivedAt && ` · Archived: ${new Date(form.archivedAt).toLocaleDateString()} by ${form.archivedBy || 'System'}`}
              </p>
              <span className="chip" style={{ marginTop: '0.5rem', borderColor: 'var(--gray-300)' }}>
                preserved responses: {form._count.Responses}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleRestore(form.id, form.title)}
                disabled={isLoading}
                className="btn btn-success"
                style={{ fontSize: '0.8125rem' }}
              >
                Restore Form
              </button>

              {userRole === 'SUPER_ADMIN' && (
                <button
                  onClick={() => handlePermanentDelete(form.id, form.title)}
                  disabled={isLoading}
                  className="btn btn-danger"
                  style={{ fontSize: '0.8125rem' }}
                >
                  Permanent Delete
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}