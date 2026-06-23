import nodemailer from 'nodemailer';

/**
 * Creates a Nodemailer transporter using env vars.
 * Works with Gmail (SMTP_HOST=smtp.gmail.com) or any SMTP provider.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false, // true for port 465, false for 587 (STARTTLS)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send a styled HTML invitation email to a candidate.
 */
export async function sendInvitationEmail(
  toEmail: string,
  candidateName: string,
  inviteLink: string
): Promise<void> {
  const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Interview Invitation – PyProctor AI</title>
  <style>
    body { margin: 0; padding: 0; background-color: #0f172a; font-family: 'Segoe UI', Arial, sans-serif; }
    .wrapper { max-width: 600px; margin: 40px auto; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border-radius: 16px; overflow: hidden; border: 1px solid rgba(99,102,241,0.3); }
    .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 40px 32px; text-align: center; }
    .header h1 { color: #fff; margin: 0 0 8px; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { color: rgba(255,255,255,0.8); margin: 0; font-size: 15px; }
    .body { padding: 40px; }
    .greeting { color: #f8fafc; font-size: 18px; font-weight: 600; margin-bottom: 16px; }
    .message { color: #94a3b8; font-size: 15px; line-height: 1.7; margin-bottom: 32px; }
    .btn-container { text-align: center; margin-bottom: 32px; }
    .btn { display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #fff !important; text-decoration: none; border-radius: 10px; font-size: 16px; font-weight: 700; letter-spacing: 0.3px; }
    .divider { border: none; border-top: 1px solid rgba(255,255,255,0.08); margin: 32px 0; }
    .link-box { background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.25); border-radius: 8px; padding: 16px; word-break: break-all; }
    .link-box p { margin: 0 0 8px; color: #94a3b8; font-size: 13px; }
    .link-box a { color: #818cf8; font-size: 13px; }
    .footer { padding: 24px 40px; text-align: center; color: #475569; font-size: 12px; border-top: 1px solid rgba(255,255,255,0.06); }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>🎯 PyProctor AI</h1>
      <p>AI-Powered Interview Platform</p>
    </div>
    <div class="body">
      <p class="greeting">Hello, ${candidateName}!</p>
      <p class="message">
        You have been invited to participate in an AI-proctored technical interview. 
        Click the button below to review the terms and begin your session at any time 
        before the link expires (<strong style="color:#f8fafc">7 days from now</strong>).
      </p>
      <div class="btn-container">
        <a href="${inviteLink}" class="btn">Start My Interview →</a>
      </div>
      <hr class="divider" />
      <p style="color:#64748b;font-size:13px;margin-bottom:12px;">
        If the button above doesn't work, copy and paste this link into your browser:
      </p>
      <div class="link-box">
        <p>Interview Link</p>
        <a href="${inviteLink}">${inviteLink}</a>
      </div>
      <p style="color:#64748b;font-size:13px;margin-top:24px;">
        ⏰ This link expires in <strong style="color:#f8fafc">7 days</strong>. Do not share it with anyone.
      </p>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} PyProctor AI · <a href="${frontendUrl}" style="color:#6366f1">Visit Platform</a>
    </div>
  </div>
</body>
</html>
  `.trim();

  await transporter.sendMail({
    from: fromAddress,
    to: toEmail,
    subject: '🎯 You Have Been Invited to an AI Interview – PyProctor AI',
    html,
    text: `Hello ${candidateName},\n\nYou have been invited to an AI-proctored technical interview.\n\nClick the link below to begin:\n${inviteLink}\n\nThis link expires in 7 days. Do not share it.\n\nPyProctor AI`,
  });
}
