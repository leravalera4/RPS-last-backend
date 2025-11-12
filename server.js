const express = require('express');

// Silence console in production
if (process.env.NODE_ENV === 'production') {
  ['log', 'warn', 'info', 'debug', 'error'].forEach((m) => {
    console[m] = () => {};
  });
}

const app = express();
const PORT = process.env.PORT || 3001;

// Import socket handlers after express setup
const { initializeSocket } = require('./src/socket/socketHandlers');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
const cors = require('cors');
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Import routes
const gameRoutes = require('./src/routes/gameRoutes');
app.use('/api/games', gameRoutes);

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Initialize Socket.IO
initializeSocket(server);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

