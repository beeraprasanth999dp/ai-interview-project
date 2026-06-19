'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProctoringService } from '@/lib/proctoring';

export default function SessionPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [question, setQuestion] = useState<{ id: string; text: string } | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [speechRecognition, setSpeechRecognition] = useState<any>(null);
  const proctorRef = useRef<ProctoringService | null>(null);

  useEffect(() => {
    // Start camera
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Setup MediaRecorder for final video
        const recorder = new MediaRecorder(stream);
        setMediaRecorder(recorder);
        // Note: For MVP, we would collect data and upload to server on complete.
        // We skip actual upload in this snippet for brevity, but it's configured.

        // Initialize Proctoring
        const proctor = new ProctoringService(async (eventType, snapshotUrl) => {
          console.warn(`Proctor Event: ${eventType}`);
          const sessionId = localStorage.getItem('sessionId');
          try {
            await fetch(`http://localhost:5000/api/sessions/${sessionId}/proctoring-event`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ eventType, snapshotUrl })
            });
          } catch (e) { console.error('Failed to log event', e); }
        });
        proctor.initialize().then(() => {
          if (videoRef.current) proctor.startProctoring(videoRef.current);
        });
        proctorRef.current = proctor;
      });

    // Setup Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setAnswerText(transcript);
      };
      setSpeechRecognition(recognition);
    }

    fetchNextQuestion();

    return () => {
      proctorRef.current?.stopProctoring();
    };
  }, []);

  const fetchNextQuestion = async () => {
    const sessionId = localStorage.getItem('sessionId');
    const res = await fetch(`http://localhost:5000/api/sessions/${sessionId}/next-question`);
    const data = await res.json();
    if (data.complete) {
      completeInterview();
    } else {
      setQuestion(data.question);
      setAnswerText('');
    }
  };

  const completeInterview = async () => {
    const sessionId = localStorage.getItem('sessionId');
    await fetch(`http://localhost:5000/api/sessions/${sessionId}/complete`, { method: 'POST' });
    proctorRef.current?.stopProctoring();
    alert('Interview submitted successfully!');
    // Here we could redirect to a thank you page
    router.push('/');
  };

  const submitAnswer = async () => {
    if (!question || !answerText.trim()) return;
    const sessionId = localStorage.getItem('sessionId');
    await fetch(`http://localhost:5000/api/sessions/${sessionId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: question.id, answerText })
    });
    fetchNextQuestion();
  };

  const toggleVoiceRecording = () => {
    if (isRecording) {
      speechRecognition?.stop();
      setIsRecording(false);
    } else {
      setAnswerText('');
      speechRecognition?.start();
      setIsRecording(true);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', padding: '2rem', gap: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Question & Answer Panel */}
      <div className="glass animate-fade-in" style={{ flex: 2, padding: '2.5rem', borderRadius: '1rem', display: 'flex', flexDirection: 'column' }}>
        {question ? (
          <>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '2rem', color: '#f8fafc' }}>
              Q: {question.text}
            </h2>
            
            <textarea
              className="input-field"
              style={{ flex: 1, resize: 'none', minHeight: '300px', marginBottom: '1.5rem', fontFamily: 'monospace', fontSize: '1.1rem' }}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Type your answer here or click the microphone to speak..."
            />

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between' }}>
              <button onClick={toggleVoiceRecording} className="btn-secondary" style={{ borderColor: isRecording ? 'var(--error)' : 'var(--border)' }}>
                {isRecording ? '🛑 Stop Recording Voice' : '🎙️ Answer with Voice'}
              </button>

              <button onClick={submitAnswer} className="btn-primary">
                Submit Answer & Next
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', marginTop: '10rem', color: '#94a3b8' }}>Loading question...</div>
        )}
      </div>

      {/* Proctoring & Video Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="glass" style={{ borderRadius: '1rem', padding: '1rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>Live Proctoring Active</h3>
          <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', backgroundColor: '#000', borderRadius: '0.5rem', overflow: 'hidden' }}>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} 
            />
          </div>
        </div>
      </div>

    </div>
  );
}
