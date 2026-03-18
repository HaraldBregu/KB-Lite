# Product Roadmap — H2 2024

**Confidential — Internal use only**  
Last updated: April 2024  
Owner: Leila Rashid (CPO)

This roadmap reflects current commitments and priorities. Items marked [COMMITTED] are in active development. Items marked [PLANNED] are approved but not yet started. Items marked [EXPLORING] are under evaluation and may not ship.

---

## NovaDeploy

### Q3 2024

**[COMMITTED] Multi-cluster atomic deployments**
Deploy to multiple clusters simultaneously with all-or-nothing semantics. If deployment fails in any cluster, all clusters roll back. This is our most-requested enterprise feature. Engineering owner: Tariq Hassan. Target: August 2024.

**[COMMITTED] GitHub Actions native experience**
First-class GitHub Actions integration — not just a webhook, but a native action that gives you NovaDeploy's full deployment model from your workflow YAML. Reduces time-to-first-deployment for new customers. Target: July 2024.

**[PLANNED] Deployment analytics dashboard**
Historical view of deployment frequency, lead time, MTTR, and change failure rate (DORA metrics). Feeds into weekly team reports. Engineering owner: TBD. Target: September 2024.

### Q4 2024

**[PLANNED] Windows node pool support**
Support for Windows worker nodes in Kubernetes clusters. Required for 3 enterprise prospects in financial services. Engineering owner: TBD. Target: November 2024.

**[EXPLORING] NovaDeploy for ECS**
Extend NovaDeploy's deployment orchestration to AWS ECS (Fargate and EC2 launch types). Large addressable market of customers not yet on Kubernetes. Requires significant platform work. Decision by end of Q3.

---

## NovaMonitor

### Q3 2024

**[COMMITTED] Cost analytics**
Show customers their infrastructure cost broken down by service, namespace, and team. Pulls data from AWS Cost Explorer, GCP Billing, and Azure Cost Management and correlates with NovaMonitor's topology model. Engineering owner: Amara Diallo. Target: September 2024.

**[COMMITTED] Mobile app (iOS and Android)**
View dashboards and receive push notifications for critical alerts on mobile. Initial scope: view-only. Target: August 2024 for iOS, September for Android.

**[PLANNED] Synthetic monitoring**
Scheduled uptime checks (HTTP, TCP, DNS) from 8 global PoPs. Tightly integrated with SLO tracking. Removes a reason to keep a separate uptime monitoring tool. Target: October 2024.

### Q4 2024

**[PLANNED] AI-assisted incident investigation**
When an alert fires, NovaMonitor surfaces related signals (other metrics that changed, recent deployments, log anomalies) and generates a natural language summary of what's probably happening. Powered by Claude. Engineering owner: TBD.

**[EXPLORING] eBPF agent**
Replace the current novaagent (based on Prometheus exporters) with an eBPF-based agent that provides deeper visibility with lower overhead. Long-term infrastructure project. POC running internally.

---

## NovaVault

### Q3 2024

**[COMMITTED] GitHub integration for CI/CD secrets**
Native GitHub Actions integration: inject secrets directly into workflow steps without writing custom fetch logic. Also covers GitLab CI. Target: July 2024.

**[COMMITTED] Secret rotation automation**
Automated rotation for supported secret types (AWS IAM, database credentials, API keys with supported providers). Rotation is triggered on schedule or by policy. Target: September 2024.

### Q4 2024

**[PLANNED] Secret sharing across organizations**
Securely share secrets between different NovaVault tenants — for MSPs, agencies, and enterprises with subsidiary structures. Complex access model. Target: December 2024.

---

## NovaMesh

### Q3 2024

**[COMMITTED] mTLS certificate visualization**
Visual map of mTLS certificate status across all services in the mesh. Shows expiry, renewal status, and policy violations at a glance. This addresses the biggest onboarding friction point. Target: August 2024.

**[PLANNED] WASM policy plugins**
Allow customers to write custom traffic policies in WebAssembly. Currently policy is limited to NovaMesh's built-in types. WASM opens up arbitrary traffic manipulation. Target: October 2024.

### Q4 2024

**[EXPLORING] Multi-cluster mesh federation**
Extend NovaMesh across multiple clusters with shared policy and identity. Large architectural undertaking. No commitment yet.

---

## Platform / Cross-Cutting

### Q3 2024

**[COMMITTED] Unified audit log**
Single API and UI for audit logs across all four NovaTech products. Requested by 12 enterprise customers for compliance (SOC 2, ISO 27001). Target: September 2024.

**[COMMITTED] Terraform provider v2**
Complete rewrite of our Terraform provider using the new Terraform Plugin Framework. Improves error messages, adds support for all current product features. Target: August 2024.

### Q4 2024

**[PLANNED] EU data residency**
All customer data stored and processed within the EU (AWS eu-west-1). Required to close 4 large EU enterprise prospects. Involves significant infrastructure changes. Target: December 2024.
