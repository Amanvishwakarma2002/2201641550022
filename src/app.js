const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { loggingMiddleware } = require('./middleware/logger');
const shorturlsRouter = require('./routes/shorturls');

const app = express();

// Mandatory: use your Pre-Test Logging Middleware
app.use(loggingMiddleware);

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// Routes
app.use('/', shorturlsRouter);

// 404 fallback
app.use((req, res) => {
  req.logger?.warn('route_not_found', { path: req.originalUrl });
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(require('./middleware/errorHandler'));

module.exports = app;
