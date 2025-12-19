import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

export const telemetryConfig = {
  serviceName: process.env.SERVICE_NAME || 'ad-agency-saas',
  serviceVersion: process.env.SERVICE_VERSION || '1.0.0',
  environment: process.env.NODE_ENV || 'development',
};

export function initializeOpenTelemetry() {
  const sdk = new NodeSDK({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: telemetryConfig.serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]:
        telemetryConfig.serviceVersion,
      [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]:
        telemetryConfig.environment,
    }),
    metricReader: new PrometheusExporter({
      port: parseInt(process.env.PROMETHEUS_PORT || '9464'),
    }),
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-http': {
          enabled: true,
        },
        '@opentelemetry/instrumentation-express': {
          enabled: true,
        },
        '@opentelemetry/instrumentation-pg': {
          enabled: true,
        },
        '@opentelemetry/instrumentation-redis': {
          enabled: true,
        },
      }),
    ],
  });

  sdk.start();

  process.on('SIGTERM', () => {
    sdk
      .shutdown()
      .then(() => console.log('OpenTelemetry terminated'))
      .catch((error) =>
        console.error('Error shutting down OpenTelemetry', error),
      );
  });

  console.log('OpenTelemetry initialized');
}

export class TracingService {
  startSpan(name: string, attributes?: Record<string, any>) {
  }

  endSpan(spanId: string) {
  }

  addEvent(spanId: string, name: string, attributes?: Record<string, any>) {
  }

  recordException(spanId: string, error: Error) {
  }
}
