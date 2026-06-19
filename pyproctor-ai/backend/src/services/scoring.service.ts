import prisma from '../config/db';

// Using mock scoring for MVP to avoid needing a real API key immediately.
// In production, you would call `gemini-1.5-pro` via the `@google/genai` SDK.

export const scoreSession = async (sessionId: string) => {
  const session = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
    include: { answers: { include: { question: true } } }
  });

  if (!session) throw new Error('Session not found');

  let totalScore = 0;
  
  for (const answer of session.answers) {
    // Mocking an LLM API call delay
    await new Promise(r => setTimeout(r, 500));
    
    // Simple heuristic for mock score: length of answer vs rubric length
    const answerLen = answer.answer_text?.length || 0;
    const rubricLen = answer.question.rubric.length;
    let score = Math.min(100, Math.round((answerLen / rubricLen) * 100));
    if (answerLen === 0) score = 0;

    const feedback = score > 80 
      ? "Excellent answer, covers all key points." 
      : score > 50 
        ? "Good attempt, but missing some nuance."
        : "Poor answer, does not address the question correctly.";

    await prisma.answer.update({
      where: { id: answer.id },
      data: { ai_score: score, ai_feedback: feedback }
    });
    
    totalScore += score;
  }

  const overall = session.answers.length > 0 ? totalScore / session.answers.length : 0;

  await prisma.interviewSession.update({
    where: { id: sessionId },
    data: { overall_score: overall }
  });

  console.log(`Session ${sessionId} scored. Overall: ${overall}`);
};
