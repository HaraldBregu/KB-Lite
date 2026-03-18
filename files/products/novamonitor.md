# NovaMonitor — Observability Platform

## Overview

NovaMonitor is NovaTech's infrastructure observability product. It provides unified metrics, logs, and traces across all of your infrastructure in a single pane of glass. It is designed for platform engineering teams managing multi-cloud, multi-cluster environments.

## The Three Pillars

### Metrics
NovaMonitor ingests metrics from any Prometheus-compatible source, CloudWatch, Azure Monitor, or our lightweight agent (novaagent). Metrics are stored at full resolution for 15 days and downsampled for up to 13 months.

Default metric retention by plan:
- Starter: 7 days full resolution, 3 months downsampled
- Growth: 15 days full resolution, 6 months downsampled
- Scale/Enterprise: 30 days full resolution, 13 months downsampled

### Logs
Log ingestion supports structured (JSON) and unstructured formats. Logs are indexed and searchable within 5 seconds of ingestion. NovaMonitor automatically extracts service name, severity, trace ID, and span ID from common log formats (Logfmt, JSON, Apache Combined).

Log retention is configurable. Default is 30 days. Long-term archival to S3 or GCS is included in Scale and Enterprise plans.

### Traces
Distributed tracing via OpenTelemetry. Supports auto-instrumentation for Node.js, Python, Go, Java, and .NET. Traces are correlated with logs and metrics automatically when a trace ID is present.

## Alerting

Alerts are configured via the NovaMonitor UI, API, or Terraform provider. Alert routing integrates natively with PagerDuty, Opsgenie, Slack, and webhook endpoints.

Alert types:
- **Threshold alerts** — simple above/below comparisons
- **Anomaly alerts** — ML-based detection of unusual patterns (Growth and above)
- **Composite alerts** — trigger on combinations of conditions across multiple signals
- **SLO burn rate alerts** — auto-generated when you define an SLO

## SLO Management

Define Service Level Objectives directly in NovaMonitor. Supported SLO types:
- Request success rate (error rate)
- Latency percentile (P95, P99)
- Availability (uptime)

NovaMonitor automatically generates burn rate alerts at 1x, 5x, and 14x burn rate windows. SLO dashboards show error budget remaining and projected exhaustion date.

## Integrations

| Tool | Type |
|---|---|
| Prometheus | Metrics source |
| Grafana | Dashboard (NovaMonitor as data source) |
| CloudWatch | Metrics source |
| Azure Monitor | Metrics source |
| Datadog | Bidirectional metric sync |
| PagerDuty | Alert routing |
| Opsgenie | Alert routing |
| Slack | Alert routing + reports |
| Terraform | Infrastructure as code |
| NovaDeploy | Deployment annotation overlay |

## Pricing

| Plan | Hosts | Log Volume | Price |
|---|---|---|---|
| Starter | Up to 25 | 10 GB/day | $299/mo |
| Growth | Up to 100 | 50 GB/day | $899/mo |
| Scale | Up to 500 | 250 GB/day | $2,499/mo |
| Enterprise | Unlimited | Custom | Custom |

Overage on log volume: $0.40/GB/day. Host overages: $8/host/month.
