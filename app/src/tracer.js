// tracer.js - sets up OpenTelemetry to send traces to Jaeger
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');

function setupTracing(serviceName = 'observability-demo-app') {
  const exporter = new JaegerExporter({
    endpoint: 'http://jaeger:14268/api/traces'
    // For UDP agent: { host: 'jaeger', port: 6832 }
  });

  const sdk = new NodeSDK({
    traceExporter: exporter,
    instrumentations: [getNodeAutoInstrumentations()],
    serviceName
  });

  sdk.start()
    .then(() => {
      console.log('OpenTelemetry initialized');
    })
    .catch((err) => {
      console.error('Error starting OpenTelemetry SDK', err);
    });

  // Optionally handle graceful shutdown
  process.on('SIGTERM', () => {
    sdk.shutdown()
      .then(() => console.log('Tracing terminated'))
      .catch((e) => console.log('Error terminating tracing', e));
  });
}

module.exports = { setupTracing };