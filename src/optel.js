import { SimpleSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { DocumentLoadInstrumentation } from "@opentelemetry/instrumentation-document-load";
import { ZoneContextManager } from "@opentelemetry/context-zone";
import { registerInstrumentations } from "@opentelemetry/instrumentation";
import { W3CTraceContextPropagator } from "@opentelemetry/core";
import {
  SEMRESATTRS_SERVICE_NAME,
  SEMRESATTRS_DEPLOYMENT_ENVIRONMENT,
} from "@opentelemetry/semantic-conventions";
import { Resource } from "@opentelemetry/resources";

const {
  OTLPTraceExporter,
} = require("@opentelemetry/exporter-trace-otlp-http");

const otlpExporter = new OTLPTraceExporter({
  url: "http://localhost:4318/v1/traces",
});

const provider = new WebTracerProvider({
  spanProcessors: [new SimpleSpanProcessor(otlpExporter)],
  resource: new Resource({
    [SEMRESATTRS_SERVICE_NAME]: "Frontend-app",
    [SEMRESATTRS_DEPLOYMENT_ENVIRONMENT]: "1.0.0",
  }),
});

provider.register({
  contextManager: new ZoneContextManager(),
  propagator: new W3CTraceContextPropagator(),
});

// Registering instrumentations
registerInstrumentations({
  instrumentations: [new DocumentLoadInstrumentation()],
});

console.log("optel>>>>>>>>>>");
