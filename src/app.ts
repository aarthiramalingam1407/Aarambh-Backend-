import express, { Application, NextFunction, Request, Response } from 'express';

import cors from 'cors';
import assessmentRoutes from './routes/assessment.routes';
import assessmentQuestionRoutes from './routes/assessmentQuestion.routes';
import assessmentResultRoutes from './routes/assessmentResult.routes';
import careerRoutes from './routes/career.routes';
import roadmapRoutes from './routes/roadmap.routes';
import roadmapTopicRoutes from './routes/roadmapTopic.routes';
import skillRoutes from './routes/skill.routes';
import studentRoutes from './routes/student.routes';
import studentProgressRoutes from './routes/studentProgress.routes';
import studentSkillRoutes from './routes/student-skill.routes';

const app: Application = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://aarthiramalingam1407.github.io',
  'https://aarambh-frontend-production.up.railway.app',
];

app.use(cors({
  origin: allowedOrigins,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'Aarambh Backend',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    message: 'Welcome to Aarambh API',
    version: '1.0.0',
  });
});

app.use('/api/students', studentRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/careers', careerRoutes);
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/roadmap-topics', roadmapTopicRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/assessment-questions', assessmentQuestionRoutes);
app.use('/api/assessment-results', assessmentResultRoutes);
app.use('/api/student-skills', studentSkillRoutes);
app.use('/api/student-progress', studentProgressRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
  });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack || err.message);

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    details: process.env.NODE_ENV === 'production' ? undefined : err.message,
  });
});

export default app;
