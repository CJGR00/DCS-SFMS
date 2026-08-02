'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type UserItem = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
};

export default function UserManagementClient({
  users,
  currentUserId,
}: {
  users: UserItem[];
  currentUserId: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'SUPER_ADMIN' | 'ADMIN' | 'DEPT_HEAD' | 'QA_OFFICER'>('ADMIN');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  
  // Edit State
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState<'SUPER_ADMIN' | 'ADMIN' | 'DEPT_HEAD' | 'QA_OFFICER'>('ADMIN');

  const router = useRouter();

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsCreating(true);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CREATE', name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create user');
      setSuccess(`Account created for ${name} (${role}).`);
      setName('');
      setEmail('');
      setPassword('');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error creating account');
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (user: UserItem) => {
    if (user.id === currentUserId) {
      alert('You cannot deactivate your own logged-in account.');
      return;
    }
    const nextState = !user.isActive;
    if (!confirm(`${nextState ? 'Activate' : 'Deactivate'} account for ${user.name}?`)) return;
    setLoadingId(user.id);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TOGGLE_ACTIVE', userId: user.id, isActive: nextState }),
      });
      if (!res.ok) throw new Error('Failed to update user status');
      router.refresh();
    } catch {
      alert('Failed to update account status.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleStartEdit = (user: UserItem) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role as any);
    setEditPassword('');
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setError('');
    setSuccess('');
    setLoadingId(editingUser.id);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE',
          userId: editingUser.id,
          name: editName,
          email: editEmail,
          password: editPassword || undefined,
          role: editRole
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user');
      setSuccess(`Account details updated for ${editName}.`);
      setEditingUser(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating account');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDeleteUser = async (user: UserItem) => {
    if (user.id === currentUserId) {
      alert('You cannot delete your own account.');
      return;
    }
    if (!confirm(`⚠️ WARNING: Are you sure you want to PERMANENTLY DELETE the account for "${user.name}"? This action cannot be undone.`)) {
      return;
    }
    setLoadingId(user.id);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'DELETE', userId: user.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');
      setSuccess(`Account for ${user.name} permanently deleted.`);
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete account.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '2rem' }}>
      
      {/* Edit Form Modal/Section */}
      {editingUser && (
        <form onSubmit={handleUpdateUser} style={{
          background: '#FFFBEB',
          border: '2px solid #F59E0B',
          borderRadius: '14px',
          padding: '1.75rem',
          display: 'grid',
          gap: '1.25rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#B45309', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
            ✏️ Edit Account: {editingUser.name}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input required type="text" value={editName} onChange={(e) => setEditName(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input required type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>New Password (leave blank to keep current)</label>
              <input type="password" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} placeholder="••••••••" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>System Role</label>
              <select value={editRole} onChange={(e) => setEditRole(e.target.value as any)} style={inputStyle}>
                <option value="ADMIN">Regular Admin (Assigned)</option>
                <option value="SUPER_ADMIN">Main / Super Admin</option>
                <option value="DEPT_HEAD">Department Head</option>
                <option value="QA_OFFICER">Quality Assurance Officer</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={handleCancelEdit} style={{ ...buttonStyle, background: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' }}>
              Cancel
            </button>
            <button type="submit" style={{ ...buttonStyle, background: '#D97706' }}>
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Create Account Form */}
      {!editingUser && (
        <form onSubmit={handleCreateUser} style={{
          background: '#FFFFFF',
          border: '2px solid #E2E8F0',
          borderRadius: '14px',
          padding: '1.75rem',
          display: 'grid',
          gap: '1.25rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
        }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
            ➕ Create New System User / Admin Account
          </h2>

          {error && <div style={{ color: '#DC2626', background: '#FEF2F2', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #FCA5A5', fontWeight: 600 }}>⚠️ {error}</div>}
          {success && <div style={{ color: '#15803D', background: '#DCFCE7', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #86EFAC', fontWeight: 600 }}>✓ {success}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maria Santos" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. msantos@sfms.local" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>System Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value as any)} style={inputStyle}>
                <option value="ADMIN">Regular Admin (Assigned)</option>
                <option value="SUPER_ADMIN">Main / Super Admin</option>
                <option value="DEPT_HEAD">Department Head</option>
                <option value="QA_OFFICER">Quality Assurance Officer</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button disabled={isCreating} style={buttonStyle}>
              {isCreating ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </form>
      )}

      {/* Account Roster Table */}
      <section style={{
        background: '#FFFFFF',
        border: '2px solid #E2E8F0',
        borderRadius: '14px',
        padding: '1.75rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
      }}>
        <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.3rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
          👥 System Accounts & Role Permissions
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '1.05rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.85rem 1rem' }}>User / Email</th>
                <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem' }}>Created</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '1rem' }}>
                    <strong style={{ color: '#0F172A', display: 'block' }}>{user.name}</strong>
                    <span style={{ fontSize: '0.9rem', color: '#64748B' }}>{user.email}</span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      padding: '0.3rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      background: user.role === 'SUPER_ADMIN' ? '#EFF6FF' : '#F1F5F9',
                      color: user.role === 'SUPER_ADMIN' ? '#1D4ED8' : '#334155',
                      border: user.role === 'SUPER_ADMIN' ? '1px solid #93C5FD' : '1px solid #CBD5E1'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      padding: '0.3rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      background: user.isActive ? '#DCFCE7' : '#FEF2F2',
                      color: user.isActive ? '#15803D' : '#DC2626'
                    }}>
                      {user.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: '#64748B', fontSize: '0.95rem' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleStartEdit(user)}
                        disabled={loadingId === user.id}
                        style={{
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          border: '1px solid #CBD5E1',
                          background: '#F8FAFC',
                          color: '#475569',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleToggleActive(user)}
                        disabled={loadingId === user.id || user.id === currentUserId}
                        style={{
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          border: 'none',
                          background: user.isActive ? '#FEF2F2' : '#DCFCE7',
                          color: user.isActive ? '#DC2626' : '#15803D',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: user.id === currentUserId ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user)}
                        disabled={loadingId === user.id || user.id === currentUserId}
                        style={{
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#FEF2F2',
                          color: '#DC2626',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: user.id === currentUserId ? 'not-allowed' : 'pointer'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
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

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '1.05rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.4rem' };
const inputStyle: React.CSSProperties = { width: '100%', border: '2px solid #CBD5E1', borderRadius: '8px', padding: '0.75rem 0.9rem', fontSize: '1.05rem', background: '#FFFFFF', boxSizing: 'border-box' };
const buttonStyle: React.CSSProperties = { border: 0, borderRadius: '8px', padding: '0.85rem 1.4rem', background: '#0055FF', color: '#FFFFFF', cursor: 'pointer', fontWeight: 700, fontSize: '1.05rem' };
