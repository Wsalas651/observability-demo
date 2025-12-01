// index.js - main Express app
const express = require('express');
const winston = require('winston');
const { setupTracing } = require('./tracer');
const { register, metricsMiddleware } = require('./metrics');

const app = express();
const port = process.env.PORT || 3000;

// Setup tracing (sends traces to Jaeger container)
setupTracing('observability-demo-app');

// Setup logger (structured JSON to stdout)
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

// Use metrics middleware
app.use(metricsMiddleware);

// Simple endpoints
app.get('/', (req, res) => {
  logger.info('Home page requested', { route: '/', method: req.method });
  res.send('Hello from observability demo!');
});

app.get('/fast', (req, res) => {
  logger.info('Fast endpoint', { route: '/fast' });
  res.send('Quick response');
});

app.get('/slow', async (req, res) => {
  logger.info('Slow endpoint start', { route: '/slow' });
  // Simulate work
  await new Promise((r) => setTimeout(r, 600));
  logger.info('Slow endpoint end', { route: '/slow' });
  res.send('Slow response (600ms)');
});

app.get('/error', (req, res) => {
  logger.error('Simulated error', { route: '/error', severity: 'high' });
  res.status(500).send('Something went wrong');
});

// Expose Prometheus metrics
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (ex) {
    res.status(500).end(ex);
  }
});

app.listen(port, () => {
  console.log(`App listening on http://localhost:${port}`);
});