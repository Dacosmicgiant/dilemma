import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/', limiter);

// Routes
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'DILEMMA API is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes (to be implemented)
app.use('/api/auth', (req, res) => res.json({ message: 'Auth routes - Coming soon' }));
app.use('/api/profile', (req, res) => res.json({ message: 'Profile routes - Coming soon' }));
app.use('/api/tasks', (req, res) => res.json({ message: 'Tasks routes - Coming soon' }));
app.use('/api/habits', (req, res) => res.json({ message: 'Habits routes - Coming soon' }));
app.use('/api/time-logs', (req, res) => res.json({ message: 'Time logs routes - Coming soon' }));
app.use('/api/checkins', (req, res) => res.json({ message: 'Check-ins routes - Coming soon' }));
app.use('/api/circuit-breakers', (req, res) => res.json({ message: 'Circuit breakers routes - Coming soon' }));
app.use('/api/dashboard', (req, res) => res.json({ message: 'Dashboard routes - Coming soon' }));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 DILEMMA API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});