# NovaDeploy — Product Documentation

## What is NovaDeploy?

NovaDeploy is a deployment orchestration platform for Kubernetes. It enables engineering teams to ship code with zero downtime, instant rollback capability, and full audit trails. NovaDeploy sits between your CI pipeline and your Kubernetes cluster, managing the mechanics of how code gets from a merged PR to running in production.

## Core Features

### Progressive Delivery
NovaDeploy supports canary deployments and blue/green strategies out of the box. You define the rollout profile in a YAML manifest and NovaDeploy handles traffic splitting, health checking, and automatic promotion or rollback.

```yaml
# Example canary configuration
apiVersion: novadeploy.io/v1
kind: Rollout
metadata:
  name: payments-service
spec:
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: { duration: 5m }
        - setWeight: 50
        - pause: { duration: 10m }
        - setWeight: 100
      autoRollback:
        enabled: true
        errorRateThreshold: 2.0
        latencyP99ThresholdMs: 500
```

### Deployment Gates
Gates are automated checks that must pass before a rollout can proceed. Built-in gate types include:
- **Metric gates** — checks against Prometheus, Datadog, or NovaMonitor
- **Approval gates** — requires explicit sign-off from a named team or individual
- **Time gates** — blocks deployments outside a defined maintenance window
- **Test gates** — runs a specified test suite and blocks on failure

### Instant Rollback
Every deployment creates a versioned snapshot. Rollback to any previous version in under 30 seconds via CLI, dashboard, or API. Rollback respects the same gates as forward deployments unless the `--force` flag is used (requires elevated permissions).

### Audit Trail
All deployment events — including who triggered them, what config was applied, what gates were evaluated, and what the result was — are stored immutably for 2 years. Exportable to S3, GCS, or any S3-compatible storage.

## Pricing

| Plan | Price | Included |
|---|---|---|
| Starter | $499/mo | Up to 5 clusters, 10 users |
| Growth | $1,499/mo | Up to 20 clusters, 50 users |
| Scale | $3,999/mo | Unlimited clusters, unlimited users |
| Enterprise | Custom | SSO, SLA, dedicated support |

Annual billing gives 20% discount on all plans.

## Supported Environments

- Kubernetes 1.24 and above
- EKS, GKE, AKS, and self-managed clusters
- Helm 3.x chart deployments
- ArgoCD integration (side-by-side mode)
- GitHub Actions, GitLab CI, CircleCI, Buildkite native integrations

## SLA

- Uptime: 99.9% for Growth and Scale plans
- Uptime: 99.95% for Enterprise
- API response time: P99 < 200ms
- Support response: 4 hours (Growth), 1 hour (Scale), 15 minutes (Enterprise)

## Known Limitations (v3.2)

- Multi-cluster atomic deployments (deploy to 5 clusters or none) are on the roadmap for Q3 2024
- Windows node pools are not currently supported
- Maximum manifest size is 5MB
