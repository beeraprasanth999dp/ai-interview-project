'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { use } from "react";
import { API_BASE } from '@/lib/api';

export default function TermsPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();
  const [candidateName, setCandidateName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/invite/${token}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) setError(data.error);
        else setCandidateName(data.candidateName);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to validate link');
        setLoading(false);
      });
  }, [token]);

  const handleAccept = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/invite/${token}/accept`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      localStorage.setItem('sessionId', data.sessionId);
      router.push(`/interview/${token}/device-check`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (error) return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--error)' }}>{error}</div>;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem' }}>
      <div className="glass animate-fade-in" style={{ padding: '2.5rem', borderRadius: '1rem', maxWidth: '600px', width: '100%' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }} className="gradient-text">
          Welcome, {candidateName}
        </h1>

        <div style={{ backgroundColor: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '2rem', height: '300px', overflowY: 'auto', fontSize: '0.9rem', lineHeight: 1.6, color: '#cbd5e1' }}>
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Terms & Conditions</h2>
          <p style={{ marginBottom: '1rem' }}>By proceeding with this technical interview, you agree to the following:</p>
          <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
            <li style={{ marginBottom: '0.5rem' }}>Your video and audio will be recorded for the duration of the interview for review by the organizer.</li>
            <li style={{ marginBottom: '0.5rem' }}>AI-based proctoring algorithms will analyze your video feed locally to ensure academic integrity.</li>
            <li style={{ marginBottom: '0.5rem' }}>You must keep your face clearly visible in the camera frame.</li>
            <li style={{ marginBottom: '0.5rem' }}>The use of secondary devices (phones, tablets, second monitors) is strictly prohibited.</li>
            <li style={{ marginBottom: '0.5rem' }}>The presence of other individuals during the interview is not allowed.</li>
          </ul>
          <p>If you do not consent to these terms, please close this window. Your refusal will be logged.</p>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--primary)' }}
          />
          <span>I have read, understood, and accept the Terms & Conditions.</span>
        </label>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            className="btn-primary"
            style={{ flex: 1, opacity: accepted ? 1 : 0.5, cursor: accepted ? 'pointer' : 'not-allowed' }}
            disabled={!accepted}
            onClick={handleAccept}
          >
            I Accept & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
