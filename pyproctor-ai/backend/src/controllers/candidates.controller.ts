import { Request, Response } from 'express';
import crypto from 'crypto';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendInvitationEmail } from '../services/email.service';

export const addCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, phone } = req.body;
    const organizer_id = req.organizerId;
    if (!organizer_id) return res.status(401).json({ error: 'Unauthorized' });

    const candidate = await prisma.candidate.create({
      data: { organizer_id, name, email, phone }
    });

    res.status(201).json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add candidate' });
  }
};

export const listCandidates = async (req: AuthRequest, res: Response) => {
  try {
    const organizer_id = req.organizerId;
    if (!organizer_id) return res.status(401).json({ error: 'Unauthorized' });

    const candidates = await prisma.candidate.findMany({
      where: { organizer_id },
      include: { sessions: true, inviteTokens: true }
    });
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to list candidates' });
  }
};

export const grantAccess = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params['id'] as string;
    const organizer_id = req.organizerId;
    if (!organizer_id) return res.status(401).json({ error: 'Unauthorized' });

    const candidate = await prisma.candidate.findFirst({
      where: { id, organizer_id: organizer_id as string }
    });

    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    const token = crypto.randomBytes(32).toString('hex');
    const expires_at = new Date();
    expires_at.setDate(expires_at.getDate() + 7); // Token valid for 7 days

    await prisma.inviteToken.create({
      data: {
        candidate_id: candidate.id,
        token,
        expires_at
      }
    });

    await prisma.candidate.update({
      where: { id },
      data: { access_granted: true }
    });

    const inviteLink = `${process.env.FRONTEND_URL}/interview/${token}/terms`;

    // Send real invitation email
    try {
      await sendInvitationEmail(candidate.email, candidate.name, inviteLink);
      console.log(`[Email] Invitation sent to ${candidate.email}`);
    } catch (emailError) {
      console.error('[Email] Failed to send invitation email:', emailError);
      // Don't fail the request if email sending fails — log and continue
    }

    res.json({ message: 'Access granted, invitation email sent', inviteLink });
  } catch (error) {
    res.status(500).json({ error: 'Failed to grant access' });
  }
};

export const getReport = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params['id'] as string;
    const organizer_id = req.organizerId;
    if (!organizer_id) return res.status(401).json({ error: 'Unauthorized' });

    const candidate = await prisma.candidate.findFirst({
      where: { id, organizer_id: organizer_id as string },
      include: {
        sessions: {
          include: {
            answers: { include: { question: true } },
            proctorEvents: true
          }
        }
      }
    });

    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report' });
  }
};
