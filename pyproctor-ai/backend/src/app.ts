import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import candidateRoutes from './routes/candidates.routes';
import inviteRoutes from './routes/invite.routes';
import sessionRoutes from './routes/sessions.routes';

const app = express();

// Allow requests from the configured frontend URL (set FRONTEND_URL in env)
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3000', // always allow local dev
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/invite', inviteRoutes);
app.use('/api/sessions', sessionRoutes);

// Health check (used by Railway / Render to verify the app is running)
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;
