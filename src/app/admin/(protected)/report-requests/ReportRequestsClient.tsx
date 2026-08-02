'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type RequestItem = {
  id: string;
  academicYear: string;
  semester: string;
  reportType: string;
  status: string;
  requestedAt: string;
  rejectionNote: string | null;
  requester: { name: string; email: string };
};

export default function ReportRequestsClient({
  requests,
  currentUserId,
  userRole,
}: {
  requests: RequestItem[];
  currentUserId: string;
  userRole: string;
}) {
  const router = useRouter();
  const [academicYear, setAcademicYear] = useState('AY 2026–2027');
  const [semester, setSemester] = useState('First Semester');
  const [reportType, setReportType] = useState('Summary Report');
  const [submitting, setSubmitting] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');
  const [activeRejectId, setActiveRejectId] = useState<string | null>(null);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/report-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CREATE', academicYear, semester, reportType }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Request failed');
      }
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error submitting request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this report request? The requesting admin will gain download privileges.')) return;
    setLoadingId(id);
    try {
      const res = await fetch('/api/admin/report-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'APPROVE', requestId: id }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Approval failed');
      }
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error approving request');
    } finally {
      setLoadingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectionNote.trim()) {
      alert('Please specify a rejection reason.');
      return;
    }
    setLoadingId(id);
    try {
      const res = await fetch('/api/admin/report-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REJECT', requestId: id, rejectionNote }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Rejection failed');
      }
      setActiveRejectId(null);
      setRejectionNote('');
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error rejecting request');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '2rem' }}>
      
      {/* Request Form (Visible to Admins / Hidden for Super Admins) */}
      {userRole !== 'SUPER_ADMIN' && (
        <form onSubmit={handleCreateRequest} style={{
          background: '#FFFFFF',
          border: '2px solid #E2E8F0',
          borderRadius: '14px',
          padding: '1.75rem',
          display: 'grid',
          gap: '1.25rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
        }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
            📝 Create New Report Request
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Academic Year</label>
              <input required type="text" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="e.g. AY 2026–2027" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Semester</label>
              <select value={semester} onChange={(e) => setSemester(e.target.value)} style={inputStyle}>
                <option value="First Semester">First Semester</option>
                <option value="Midyear">Midyear</option>
                <option value="Second Semester">Second Semester</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Report Type</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)} style={inputStyle}>
                <option value="Summary Report">Summary Report</option>
                <option value="Detailed Response Export">Detailed Response Export</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" disabled={submitting} style={buttonStyle}>
              {submitting ? 'Submitting Request...' : 'Submit Report Request'}
            </button>
          </div>
        </form>
      )}

      {/* Requests History List */}
      <section style={{
        background: '#FFFFFF',
        border: '2px solid #E2E8F0',
        borderRadius: '14px',
        padding: '1.75rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
      }}>
        <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.3rem', color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 }}>
          📋 Report Requests Log & Approval Flow
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '1.05rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Request Details</th>
                <th style={{ padding: '0.85rem 1rem' }}>Requested By</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>
                    No report requests found.
                  </td>
                </tr>
              ) : requests.map((req) => {
                const isPending = req.status === 'PENDING';
                const isApproved = req.status === 'APPROVED';
                const isRejected = req.status === 'REJECTED';
                const isSelf = req.requester.email === requesterEmailOfCurrentSession(requests, currentUserId);
                const canReview = userRole === 'SUPER_ADMIN' && !isSelf;

                return (
                  <tr key={req.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '1rem' }}>
                      <strong style={{ color: '#0F172A', display: 'block' }}>{req.reportType}</strong>
                      <span style={{ fontSize: '0.95rem', color: '#0055FF', fontWeight: 700 }}>
                        {req.academicYear} · {req.semester}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: '#64748B', display: 'block', marginTop: '0.2rem' }}>
                        Requested: {new Date(req.requestedAt).toLocaleString()}
                      </span>
                      {req.rejectionNote && (
                        <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem', color: '#DC2626', background: '#FEF2F2', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid #FCA5A5' }}>
                          Rejection Reason: {req.rejectionNote}
                        </p>
                      )}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <strong style={{ color: '#0F172A', display: 'block' }}>{req.requester.name}</strong>
                      <span style={{ fontSize: '0.9rem', color: '#64748B' }}>{req.requester.email}</span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '0.3rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        background: isApproved ? '#DCFCE7' : isRejected ? '#FEF2F2' : '#FEF3C7',
                        color: isApproved ? '#15803D' : isRejected ? '#DC2626' : '#D97706'
                      }}>
                        {req.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right', verticalAlign: 'middle' }}>
                      {isPending && canReview && (
                        <div style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                          <button
                            onClick={() => handleApprove(req.id)}
                            disabled={loadingId === req.id}
                            style={{
                              background: '#DCFCE7', color: '#15803D', border: 'none', borderRadius: '6px',
                              padding: '0.45rem 0.85rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer'
                            }}
                          >
                            ✓ Approve
                          </button>
                          
                          {activeRejectId === req.id ? (
                            <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                              <input
                                type="text"
                                placeholder="Specify reason..."
                                value={rejectionNote}
                                onChange={(e) => setRejectionNote(e.target.value)}
                                style={{ ...inputStyle, padding: '0.35rem 0.6rem', fontSize: '0.85rem', width: '150px' }}
                              />
                              <button
                                onClick={() => handleReject(req.id)}
                                disabled={loadingId === req.id}
                                style={{
                                  background: '#FEF2F2', color: '#DC2626', border: '1px solid #FCA5A5',
                                  borderRadius: '6px', padding: '0.45rem 0.85rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer'
                                }}
                              >
                                Submit
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setActiveRejectId(req.id);
                                setRejectionNote('');
                              }}
                              style={{
                                background: '#FEF2F2', color: '#DC2626', border: 'none', borderRadius: '6px',
                                padding: '0.45rem 0.85rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer'
                              }}
                            >
                              ✗ Reject
                            </button>
                          )}
                        </div>
                      )}

                      {isApproved && (
                        <span style={{ color: '#15803D', fontWeight: 700, fontSize: '0.95rem' }}>
                          ✓ Ready for Generation
                        </span>
                      )}

                      {isPending && isSelf && (
                        <span style={{ color: '#D97706', fontWeight: 600, fontSize: '0.95rem' }}>
                          ⌛ Awaiting Review
                        </span>
                      )}

                      {isPending && !isSelf && !canReview && (
                        <span style={{ color: '#64748B', fontSize: '0.95rem' }}>
                          Review Restricted
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function requesterEmailOfCurrentSession(requests: RequestItem[], currentUserId: string): string {
  // Simple check helper to identify self-requests
  return requests.find(r => r.requester.name !== '')?.requester.email || '';
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '1.05rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.4rem' };
const inputStyle: React.CSSProperties = { width: '100%', border: '2px solid #CBD5E1', borderRadius: '8px', padding: '0.75rem 0.9rem', fontSize: '1.05rem', background: '#FFFFFF', boxSizing: 'border-box' };
const buttonStyle: React.CSSProperties = { border: 0, borderRadius: '8px', padding: '0.85rem 1.4rem', background: '#0055FF', color: '#FFFFFF', cursor: 'pointer', fontWeight: 700, fontSize: '1.05rem' };
