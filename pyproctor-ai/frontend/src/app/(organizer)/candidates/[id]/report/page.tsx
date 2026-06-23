'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from "next/navigation";
import { API_BASE } from '@/lib/api';

export default function ReportPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [candidate, setCandidate] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      const token = localStorage.getItem('organizerToken');
      if (!token) return router.push('/login');

      try {
        const res = await fetch(`${API_BASE}/api/candidates/${id}/report`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setCandidate(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, [id]);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading report...</div>;
  if (!candidate) return <div style={{ padding: '2rem', textAlign: 'center' }}>Candidate not found.</div>;

  const session = candidate.sessions?.[0];

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }} className="animate-fade-in">
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={() => router.push('/dashboard')} className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          ← Back
        </button>
        <h1 style={{ fontSize: '2rem', fontWeight: 700 }} className="gradient-text">{candidate.name}'s Report</h1>
      </div>

      {!session ? (
        <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', textAlign: 'center' }}>
          Candidate has not started the interview yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

          {/* Header Stats */}
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div className="glass" style={{ flex: 1, padding: '1.5rem', borderRadius: '1rem', textAlign: 'center' }}>
              <h3 style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Overall AI Score</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: session.overall_score >= 70 ? 'var(--success)' : session.overall_score >= 50 ? '#f59e0b' : 'var(--error)' }}>
                {session.overall_score !== null ? `${session.overall_score}%` : 'Pending'}
              </div>
            </div>
            <div className="glass" style={{ flex: 1, padding: '1.5rem', borderRadius: '1rem', textAlign: 'center' }}>
              <h3 style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Proctoring Flags</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: session.proctorEvents?.length > 0 ? 'var(--error)' : 'var(--success)' }}>
                {session.proctorEvents?.length || 0}
              </div>
            </div>
          </div>

          {/* Session Recording Mock */}
          <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Session Recording</h2>
            {session.recording_url ? (
              <video src={session.recording_url} controls style={{ width: '100%', borderRadius: '0.5rem', backgroundColor: '#000' }} />
            ) : (
              <div style={{ width: '100%', aspectRatio: '16/9', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                Recording not available / Video upload mocked for MVP
              </div>
            )}
          </div>

          {/* Proctoring Timeline */}
          <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Proctoring Timeline</h2>
            {session.proctorEvents?.length > 0 ? (
              <ul style={{ listStyle: 'none' }}>
                {session.proctorEvents.map((evt: any) => (
                  <li key={evt.id} style={{ display: 'flex', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ color: 'var(--error)', fontWeight: 600, width: '60px' }}>{Math.floor(evt.timestamp_in_session / 60)}:{(evt.timestamp_in_session % 60).toString().padStart(2, '0')}</div>
                    <div>
                      <span style={{ fontWeight: 600 }}>{evt.event_type.replace('_', ' ')}</span>
                      {evt.snapshot_url && (
                        <div style={{ marginTop: '0.5rem' }}>
                          <img src={evt.snapshot_url} alt="Snapshot" style={{ width: '150px', borderRadius: '0.25rem' }} />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div style={{ color: '#94a3b8' }}>No suspicious activity detected.</div>
            )}
          </div>

          {/* AI Question Feedback */}
          <div className="glass" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>AI Feedback</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {session.answers?.map((ans: any, i: number) => (
                <div key={ans.id} style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Q{i + 1}: {ans.question.text}</h3>
                  <div style={{ color: '#cbd5e1', marginBottom: '1rem', fontStyle: 'italic' }}>
                    "{ans.answer_text}"
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.25rem 0.5rem', backgroundColor: 'var(--primary)', borderRadius: '0.25rem', fontWeight: 600 }}>
                      Score: {ans.ai_score}%
                    </div>
                    <div style={{ color: '#94a3b8' }}>
                      {ans.ai_feedback}
                    </div>
                  </div>
                </div>
              ))}
              {(!session.answers || session.answers.length === 0) && (
                <div style={{ color: '#94a3b8' }}>No answers submitted yet.</div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
