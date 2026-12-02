import express from 'express';
import { getDatabaseStatus } from '../config/db.js';

const router = express.Router();

// GET /api/health - Endpoint to check if backend and database are running
router.get('/', (req, res) => {
  const dbStatus = getDatabaseStatus();

  res.status(200).json({
    status: 'ok',
    message: 'ServiceBuddy backend server is active and running!',
    service: 'ServiceBuddy API',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbStatus.status,
      connected: dbStatus.stateCode === 1,
      host: dbStatus.host,
      name: dbStatus.name,
    },
  });
});

export default router;
