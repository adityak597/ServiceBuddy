import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import healthRoutes from './routes/health.routes.js';
import serviceRoutes from './routes/service.routes.js';
import authRoutes from './routes/auth.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env regardless of working directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Middleware
app.use(cors({
  origin: CLIENT_URL,
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/auth', authRoutes);

// Root test route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to ServiceBuddy API. Use /api/health to check server status.'
  });
});

// Connect to MongoDB and start server
const startServer = async () => {
  // Attempt database connection
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ServiceBuddy backend server running on http://localhost:${PORT}`);
    console.log(`Health check available at http://localhost:${PORT}/api/health`);
    console.log(`Services API available at http://localhost:${PORT}/api/services`);
    console.log(`Auth API available at http://localhost:${PORT}/api/auth`);
  });
};

startServer();
