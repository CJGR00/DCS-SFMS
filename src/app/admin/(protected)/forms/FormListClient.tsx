'use client';

import { useState } from 'react';
import Link from 'next/link';
import { deleteForm, toggleFormStatus } from './actions';

type FormItem = {
  id: string;
  title: string;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED' | string;
  event: { name: string };
  _count: { Questions: number; Responses: number };
};

export default function FormListClient({ forms }: { forms: FormItem[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete form "${title}"?`)) return;
    setLoadingId(id);
    try {
      await deleteForm(id);
    } catch {
      alert('Failed to delete form.');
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
    return <p style={{ color: '#64748b' }}>No forms have been created yet.</p>;
  }

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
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
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '1rem 1.25rem',
              background: '#fff',
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            <div>
              <Link
                href={`/form/${form.id}`}
                style={{ color: '#0f172a', fontWeight: 600, textDecoration: 'none' }}
              >
                {form.title}
              </Link>
              <p style={{ color: '#64748b', margin: '0.35rem 0 0', fontSize: '0.9rem' }}>
                {form.event.name} · {form._count.Questions} questions · {form._count.Responses} responses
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
                  borderRadius: '6px',
                  padding: '0.35rem 0.75rem',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                {form.status}
              </button>

              <button
                onClick={() => handleDelete(form.id, form.title)}
                disabled={isLoading}
                style={{
                  background: '#fef2f2',
                  color: '#dc2626',
                  border: '1px solid #fca5a5',
                  borderRadius: '6px',
                  padding: '0.35rem 0.75rem',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
