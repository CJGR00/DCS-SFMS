import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import PageGuideNote from '@/components/PageGuideNote';
import UserManagementClient from './UserManagementClient';

export default async function UsersPage() {
  const session = await requireAuth();
  if (session.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard');
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: 'asc' }
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header>
        <p style={{ color: '#7C3AED', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>USER ACCOUNT MANAGEMENT</p>
        <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
          System Users & Admin Accounts
        </h1>
        <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>
          Create accounts, assign roles, and manage access permissions for system administrators.
        </p>
      </header>

      <PageGuideNote
        pageTitle="User Management"
        overview="Super Administrators can create and manage system accounts for other administrators, department heads, and quality assurance officers. Role assignment determines what features and data each account can access."
        steps={[
          { title: 'SUPER_ADMIN Role', description: 'Full access: Manage users, approve reports, archive/restore forms, view all logs.' },
          { title: 'ADMIN Role', description: 'Manage forms, QR codes, view reports, request report generation.' },
          { title: 'DEPT_HEAD / QA_OFFICER', description: 'View dashboard and respond to department reports as appropriate.' }
        ]}
      />

      <UserManagementClient users={users} currentUserId={session.userId} />
    </div>
  );
}
