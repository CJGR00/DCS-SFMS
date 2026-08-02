import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import PageGuideNote from '@/components/PageGuideNote';
import ActivityLogActions from './ActivityLogActions';

export default async function ActivityLogPage() {
  const session = await requireAuth();
  if (session.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard');
  }

  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, email: true, role: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#0F172A', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>SECURITY & AUDIT TRAILS</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
          Activity Log History
        </h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>
          Chronological record of operations performed by users and administrators. Logs cannot be modified.
        </p>
      </header>

      <PageGuideNote
        pageTitle="Activity Log"
        overview="The activity log tracks all critical actions taken inside the system, documenting the administrator name, role, date, time, and specific operational details for compliance auditing."
        steps={[
          { title: 'Immutable Log Policy', description: 'Logs are stored permanently and cannot be cleared by ordinary admins or users.' },
          { title: 'Purge & Archive Policy', description: 'Super Admins can archive logs to PDF format and purge records older than 30 days.' }
        ]}
      />

      <ActivityLogActions />

      <section style={{
        background: '#FFFFFF',
        border: '2px solid #E2E8F0',
        borderRadius: '14px',
        padding: '1.75rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '1.05rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Timestamp</th>
                <th style={{ padding: '0.85rem 1rem' }}>User / Account</th>
                <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                <th style={{ padding: '0.85rem 1rem' }}>Action</th>
                <th style={{ padding: '0.85rem 1rem' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>
                    No activities recorded in the log yet.
                  </td>
                </tr>
              ) : logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '1rem', whiteSpace: 'nowrap', color: '#475569' }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <strong style={{ color: '#0F172A', display: 'block' }}>{log.user.name}</strong>
                    <span style={{ fontSize: '0.9rem', color: '#64748B' }}>{log.user.email}</span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      background: log.user.role === 'SUPER_ADMIN' ? '#EFF6FF' : '#F1F5F9',
                      color: log.user.role === 'SUPER_ADMIN' ? '#1D4ED8' : '#334155'
                    }}>
                      {log.user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      fontWeight: 700,
                      color: log.action.includes('DELETE') || log.action.includes('REJECT') ? '#DC2626' :
                             log.action.includes('CREATE') || log.action.includes('APPROVE') || log.action.includes('RESTORE') ? '#15803D' : '#1E293B'
                    }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: '#334155' }}>
                    {log.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
