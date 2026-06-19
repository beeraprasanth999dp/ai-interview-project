import { Request, Response } from 'express';
import prisma from '../config/db';
import { scoreSession } from '../services/scoring.service';

export const startSession = async (req: Request, res: Response) => {
  try {
    const id = req.params['id'] as string;
    await prisma.interviewSession.update({
      where: { id },
      data: { status: 'in-progress' }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to start session' });
  }
};

export const getNextQuestion = async (req: Request, res: Response) => {
  try {
    const id = req.params['id'] as string;
    const session = await prisma.interviewSession.findUnique({
      where: { id },
      include: { answers: true }
    });

    if (!session) return res.status(404).json({ error: 'Session not found' });

    // Fetch all questions
    const allQuestions = await prisma.question.findMany();
    
    // Find a question not yet answered in this session
    const answeredQuestionIds = session.answers.map(a => a.question_id);
    const nextQuestion = allQuestions.find(q => !answeredQuestionIds.includes(q.id));

    if (!nextQuestion) {
      return res.json({ complete: true });
    }

    res.json({ question: { id: nextQuestion.id, text: nextQuestion.text } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch question' });
  }
};

export const submitAnswer = async (req: Request, res: Response) => {
  try {
    const id = req.params['id'] as string;
    const { questionId, answerText } = req.body;

    const answer = await prisma.answer.create({
      data: {
        session_id: id,
        question_id: questionId,
        answer_text: answerText
      }
    });

    res.json({ success: true, answerId: answer.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit answer' });
  }
};

export const logProctoringEvent = async (req: Request, res: Response) => {
  try {
    const id = req.params['id'] as string;
    const { eventType, snapshotUrl } = req.body;

    const session = await prisma.interviewSession.findUnique({ where: { id } });
    if (!session || !session.started_at) return res.status(400).json({ error: 'Invalid session' });

    const timestamp_in_session = Math.floor((Date.now() - session.started_at.getTime()) / 1000);

    await prisma.proctoringEvent.create({
      data: {
        session_id: id,
        event_type: eventType,
        timestamp_in_session,
        snapshot_url: snapshotUrl
      }
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to log event' });
  }
};

export const completeSession = async (req: Request, res: Response) => {
  try {
    const id = req.params['id'] as string;
    await prisma.interviewSession.update({
      where: { id },
      data: { status: 'completed', ended_at: new Date() }
    });

    // Trigger AI scoring asynchronously so it does not block the response
    scoreSession(id).catch(err => {
      console.error(`Failed to score session ${id}:`, err);
    });
    
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to complete session' });
  }
};
