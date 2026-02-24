const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
const invoicesRouter = require('./routes/invoices');
const pdfRouter = require('./routes/pdf');
const licenseRouter = require('./routes/license');

const app = express();

/**
 * Security middleware
 */
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com']
    : ['http://localhost:5173'],
  credentials: true
}));

/**
 * Rate limiting
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.'
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // strict limit for sensitive endpoints
  message: 'Too many attempts, please try again later.'
});

app.use(express.json({ limit: '5mb' })); // reduced from 10mb for security
app.use(limiter); // apply rate limiting globally

/**
 * API routes with rate limiting
 */
app.use('/api/invoices', invoicesRouter);
app.use('/api/pdf', pdfRouter);
app.use('/api/license', strictLimiter, licenseRouter); // strict limit on license validation

/**
 * Serve static files
 */
app.use('/output', express.static(path.join(__dirname, 'output')));

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
