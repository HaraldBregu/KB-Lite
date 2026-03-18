# NovaVault — Secrets & Configuration Management

## What is NovaVault?

NovaVault is a secrets management and dynamic configuration platform. It replaces hardcoded credentials, environment variables stored in CI/CD systems, and ad-hoc config files with a centralized, audited, access-controlled secrets store.

## Core Concepts

### Secrets
A secret is any sensitive value: API keys, database credentials, TLS certificates, OAuth tokens. Secrets in NovaVault are encrypted at rest (AES-256-GCM) and in transit (TLS 1.3). Each secret has a version history and access policy.

### Dynamic Secrets
Instead of storing long-lived credentials, NovaVault can generate short-lived, purpose-specific credentials on demand. Supported dynamic secret types:
- PostgreSQL, MySQL, MongoDB credentials (TTL: configurable, default 1 hour)
- AWS IAM credentials (TTL: up to 12 hours)
- GCP service account keys (TTL: up to 24 hours)
- Azure AD credentials (TTL: configurable)
- SSH certificates (TTL: configurable, max 30 days)

### Namespaces
Secrets are organized into namespaces (e.g. `production/payments`, `staging/auth`). Namespaces support hierarchical access policies — granting access to `production/` grants access to all child namespaces.

### Leases
Every secret access creates a lease — a time-bound grant that can be revoked. If a service is compromised, all its leases can be revoked instantly, invalidating every credential it was using.

## Authentication Methods

Services authenticate to NovaVault using one of:
- **Kubernetes service accounts** (most common for in-cluster services)
- **AWS IAM roles** (for services running on EC2, ECS, Lambda)
- **GCP service accounts**
- **Azure Managed Identities**
- **OIDC / JWT** (for CI/CD pipelines and GitHub Actions)
- **Username + password** (for human access, MFA enforced)

## Access Policies

Policies are written in HCL (HashiCorp Configuration Language-compatible) or JSON:

```hcl
# Allow payments service to read production DB credentials
path "production/payments/db/*" {
  capabilities = ["read"]
}

# Allow DevOps team to manage all staging secrets
path "staging/*" {
  capabilities = ["create", "read", "update", "delete", "list"]
}
```

## SDKs & Integrations

- **SDKs:** Node.js, Python, Go, Java, .NET, Ruby
- **Kubernetes:** native secret injection via mutating webhook (no code changes required)
- **Terraform:** provider available for managing secrets as code
- **GitHub Actions:** official action for secret retrieval in CI pipelines
- **ArgoCD / Helm:** plugin for rendering secrets into Helm values at deploy time

## Audit Log

Every read, write, and policy change is logged immutably. Logs include: who, what, when, from which IP, using which auth method, and whether the request was allowed or denied. Exportable to Splunk, Elastic, Datadog, or S3.

## Pricing

| Plan | Secrets | Operations/mo | Price |
|---|---|---|---|
| Starter | 500 | 100K | $199/mo |
| Growth | 5,000 | 1M | $599/mo |
| Scale | Unlimited | 10M | $1,799/mo |
| Enterprise | Unlimited | Unlimited | Custom |

Dynamic secret generations count as operations.
