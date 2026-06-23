'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE } from '@/lib/api';

interface Candidate {
  id: string;
  name: string;
  email: string;
  access_granted: boolean;
  sessions: any[];
  inviteTokens?: any[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCandidateName, setNewCandidateName] = useState('');
  const [newCandidateEmail, setNewCandidateEmail] = useState('');

  const fetchCandidates = async () => {
    const token = localStorage.getItem('organizerToken');
    if (!token) return router.push('/login');

    try {
      const res = await fetch(`${API_BASE}/api/candidates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) return router.push('/login');
      const data = await res.json();
      setCandidates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleAddCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('organizerToken');
    try {
      await fetch(`${API_BASE}/api/candidates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newCandidateName, email: newCandidateEmail })
      });
      setNewCandidateName('');
      setNewCandidateEmail('');
      fetchCandidates();
    } catch (err) {
      console.error('Failed to add candidate');
    }
  };

  const handleGrantAccess = async (id: string) => {
    const token = localStorage.getItem('organizerToken');
    try {
      const res = await fetch(`${API_BASE}/api/candidates/${id}/grant-access`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      fetchCandidates();
      // Show invite link in alert so it's easy to copy
      if (data.inviteLink) {
        alert(`Access granted!\n\nCandidate invite link:\n${data.inviteLink}`);
      } else {
        alert('Access granted!');
      }
    } catch (err) {
      console.error('Failed to grant access');
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text">Organizer Dashboard</h1>
        <button onClick={() => { localStorage.removeItem('organizerToken'); router.push('/login'); }} className="btn-secondary">
          Logout
        </button>
      </div>

      <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Add Candidate</h2>
        <form onSubmit={handleAddCandidate} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#cbd5e1' }}>Name</label>
            <input
              type="text" required className="input-field"
              value={newCandidateName} onChange={(e) => setNewCandidateName(e.target.value)}
              placeholder="Jane Doe"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#cbd5e1' }}>Email</label>
            <input
              type="email" required className="input-field"
              value={newCandidateEmail} onChange={(e) => setNewCandidateEmail(e.target.value)}
              placeholder="jane@example.com"
            />
          </div>
          <button type="submit" className="btn-primary" style={{ height: '42px' }}>Add</button>
        </form>
      </div>

      <div className="glass" style={{ borderRadius: '1rem', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Invite Link</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map(candidate => {
              const session = candidate.sessions?.[0];
              // Backend stores status as lowercase ('completed', 'in-progress')
              const rawStatus = session?.status;
              const status = rawStatus === 'completed' ? 'Completed'
                : rawStatus === 'in-progress' ? 'In Progress'
                : candidate.access_granted ? 'Invited'
                : 'Not Invited';

              const activeToken = candidate.inviteTokens?.[0]?.token;
              const inviteLink = activeToken
                ? `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}/interview/${activeToken}/terms`
                : null;

              return (
                <tr key={candidate.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{candidate.name}</td>
                  <td style={{ padding: '1rem', color: '#94a3b8' }}>{candidate.email}</td>
                  <td style={{ padding: '1rem' }}>
                    {inviteLink ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <code style={{ fontSize: '0.7rem', color: '#93c5fd', wordBreak: 'break-all', maxWidth: '200px', display: 'block' }}>
                          {inviteLink}
                        </code>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(inviteLink);
                            alert('Link copied!');
                          }}
                          style={{
                            flexShrink: 0,
                            background: 'none',
                            border: '1px solid var(--border)',
                            color: '#cbd5e1',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            padding: '2px 8px',
                            borderRadius: '4px',
                          }}
                        >
                          📋
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: '#475569', fontSize: '0.875rem' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      backgroundColor:
                        status === 'Not Invited' ? 'rgba(239, 68, 68, 0.2)' :
                        status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' :
                        status === 'In Progress' ? 'rgba(251, 191, 36, 0.2)' :
                        'rgba(59, 130, 246, 0.2)',
                      color:
                        status === 'Not Invited' ? '#fca5a5' :
                        status === 'Completed' ? '#6ee7b7' :
                        status === 'In Progress' ? '#fcd34d' :
                        '#93c5fd'
                    }}>
                      {status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {!candidate.access_granted ? (
                      <button onClick={() => handleGrantAccess(candidate.id)} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                        Grant Access
                      </button>
                    ) : status === 'Completed' ? (
                      <button onClick={() => router.push(`/candidates/${candidate.id}/report`)} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                        View Report
                      </button>
                    ) : status === 'In Progress' ? (
                      <span style={{ color: '#fcd34d', fontSize: '0.875rem' }}>🟡 In Progress</span>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Awaiting Start</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {candidates.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No candidates found. Add one above.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
