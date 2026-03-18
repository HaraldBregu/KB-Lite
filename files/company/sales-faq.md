# Sales FAQ & Objection Handling

This document is for internal use by the NovaTech sales team. It covers the most common questions and objections encountered during sales cycles and recommended responses.

---

## Common Questions

### "How is NovaDeploy different from ArgoCD?"

ArgoCD is a GitOps continuous delivery tool — it keeps your cluster in sync with your Git state. NovaDeploy is a deployment orchestration layer that adds progressive delivery, automated rollback, and approval gates on top of whatever CD tool you use. We actually integrate with ArgoCD. Many customers run both.

The core differentiation: ArgoCD tells Kubernetes what should be running. NovaDeploy controls *how* you get there — safely, with visibility, with circuit breakers.

### "We already use Datadog. Why do we need NovaMonitor?"

NovaMonitor is not a Datadog replacement for most customers — it's a better home for infrastructure-layer observability (Kubernetes, service mesh, deployment events) when used alongside Datadog for APM. Our NovaMonitor ↔ Datadog integration lets you see both in the same dashboards.

For cost-sensitive customers: NovaMonitor is typically 60–70% less expensive than Datadog for equivalent infrastructure monitoring. Some customers do full replacement.

### "What's your uptime SLA?"

- Starter: 99.9% (no SLA credit)
- Growth: 99.9% with SLA credits (10% credit per 0.1% below SLA)
- Scale: 99.95% with SLA credits
- Enterprise: Negotiated, typically 99.99% with financial penalties

### "Do you support on-premises deployment?"

NovaDeploy and NovaVault both offer on-premises deployment for Enterprise customers. NovaMonitor is cloud-only (SaaS) due to the storage infrastructure required. NovaMesh is cloud-only currently.

On-prem deployments have a minimum contract value of $250K ARR and require a professional services engagement for initial setup.

### "We're concerned about vendor lock-in."

All NovaTech products use open standards:
- NovaDeploy uses standard Kubernetes CRDs — exportable to any format
- NovaMonitor exports via Prometheus remote-write and OpenTelemetry
- NovaVault is API-compatible with HashiCorp Vault (read: we can import from Vault, customers can export to Vault)
- NovaMesh implements the Envoy xDS API

We also provide data export in standard formats on request and include data portability guarantees in our DPA.

---

## Common Objections

### "It's too expensive."

First, understand what "too expensive" means — is it budget, is it ROI uncertainty, or is it comparison to a specific competitor?

If it's ROI: Calculate the cost of a deployment incident. For most companies, a single SEV1 caused by a bad deployment costs $50K–$500K in engineering time, lost revenue, and customer trust. NovaDeploy pays for itself in one prevented incident.

If it's budget: Ask about annual billing (20% discount). Ask about starting on Starter and growing into Growth. Ask if there's a specific budget holder who needs to be involved.

If it's a competitor comparison: Ask which competitor. If it's Spinnaker (open source), focus on the total cost of running and maintaining it. If it's Harness, focus on our Kubernetes-native approach and simpler pricing model.

### "We need to evaluate with our security team first."

This is a common step, not a blocker. Offer:
1. Our security questionnaire pre-fill (we have pre-answered SOC 2 Type II questionnaires for all major security frameworks)
2. A call with our security engineer directly with their security team
3. Our penetration test report (available under NDA)
4. Our compliance documentation in the Trust Center (trust.novatech.io)

Average time to security approval: 3 weeks for Growth/Scale, 6–10 weeks for Enterprise.

### "We're happy with what we have today."

Translate "happy" — are they happy with the tool, or have they just accepted the pain? Ask: "When was your last deployment incident? How long did it take to roll back?" Most teams that are "happy" with their current process have just normalized the friction.

If they truly have a good setup, focus on what NovaTech adds rather than what it replaces. The convergence of deployment, monitoring, and secrets management in one platform reduces context switching and correlation time.

### "Your company is too small. We're worried about longevity."

Counter with:
- $62M in the bank, 15-month runway, Series D in progress
- 412 enterprise customers including [reference accounts — ask your SE for the approved list]
- $36M ARR growing 50% YoY
- Source code escrow available for Enterprise customers
- Our data export guarantees mean you're never trapped even if something happens

---

## Competitive Comparison Quick Reference

| Competitor | Our Advantage |
|---|---|
| Spinnaker | No operational overhead, managed SaaS, 10x faster to set up |
| Harness | Simpler Kubernetes-native model, better pricing for pure deployment use case |
| Octopus Deploy | Cloud-native architecture, better Kubernetes support |
| Datadog (monitoring) | 60-70% lower cost for infra-layer monitoring |
| HashiCorp Vault | Easier to operate, better Kubernetes integration, competitive pricing |
| Istio (service mesh) | Managed, no YAML expertise required, built-in policy UI |
