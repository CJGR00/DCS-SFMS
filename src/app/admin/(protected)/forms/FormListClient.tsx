'use client';

import { useState } from 'react';
import Link from 'next/link';
import { archiveForm, toggleFormStatus } from './actions';

type FormItem = {
  id: string;
  title: string;
  academicYear?: string | null;
  semester?: string | null;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED' | string;
  event: { name: string };
  _count: { Questions: number; Responses: number };
};

export default function FormListClient({ forms }: { forms: FormItem[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleArchive = async (id: string, title: string) => {
    if (!confirm(`Move form "${title}" to Trash/Archive? Existing response data will be preserved safely.`)) return;
    setLoadingId(id);
    try {
      await archiveForm(id);
    } catch {
      alert('Failed to archive form.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    setLoadingId(id);
    try {
      await toggleFormStatus(id, nextStatus as 'ACTIVE' | 'CLOSED');
    } catch {
      alert('Failed to update form status.');
    } finally {
      setLoadingId(null);
    }
  };

  if (forms.length === 0) {
    return <p style={{ color: '#64748b' }}>No active forms have been created yet.</p>;
  }

  return (
    <div style={{ display: 'grid', gap: '0.85rem' }}>
      {forms.map((form) => {
        const isLoading = loadingId === form.id;
        return (
          <div
            key={form.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '1rem',
              alignItems: 'center',
              border: '2px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1.15rem 1.35rem',
              background: '#fff',
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            <div>
              <Link
                href={`/form/${form.id}`}
                style={{ color: '#0f172a', fontWeight: 700, fontSize: '1.15rem', textDecoration: 'none' }}
              >
                {form.title}
              </Link>
              <p style={{ color: '#64748b', margin: '0.4rem 0 0', fontSize: '1rem' }}>
                {form.event.name} · <strong style={{ color: '#0055ff' }}>{form.academicYear || 'AY 2026–2027'} ({form.semester || 'First Semester'})</strong> · {form._count.Questions} questions · {form._count.Responses} responses
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button
                onClick={() => handleToggleStatus(form.id, form.status)}
                disabled={isLoading}
                style={{
                  background: form.status === 'ACTIVE' ? '#dcfce7' : '#f1f5f9',
                  color: form.status === 'ACTIVE' ? '#15803d' : '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.5rem 0.85rem',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                {form.status}
              </button>

              <button
                onClick={() => handleArchive(form.id, form.title)}
                disabled={isLoading}
                title="Move to Trash / Archive"
                style={{
                  background: '#FEF2F2',
                  color: '#DC2626',
                  border: '1.5px solid #FCA5A5',
                  borderRadius: '8px',
                  padding: '0.5rem 0.85rem',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                🗑️ Archive
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
