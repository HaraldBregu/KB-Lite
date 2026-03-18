# Incident Response Runbook

## Severity Levels

### SEV1 — Critical
Definition: Complete outage of a customer-facing product, or data loss event, or security breach.
Examples: NovaDeploy API is down. NovaMonitor ingestion has stopped. Customer data deleted in error.
Response time: Immediate. On-call engineer must acknowledge within 5 minutes.
Escalation: Automatically pages on-call engineer + engineering manager + VP Engineering.

### SEV2 — High
Definition: Significant degradation of a core feature affecting multiple customers.
Examples: Deployment rollback failing for >10% of attempts. Alert delivery delayed >15 minutes. Dashboard load times >30 seconds.
Response time: On-call engineer must acknowledge within 15 minutes.
Escalation: Pages on-call engineer. EM notified but not paged.

### SEV3 — Medium
Definition: Non-critical feature degraded, or issue affecting a small number of customers.
Examples: A specific integration (e.g. GitLab webhook) is failing. A single customer's dashboard is broken. Minor UI rendering issue.
Response time: Acknowledged within 2 hours.
Escalation: Ticket created in Linear. Assigned to owning team. No paging.

### SEV4 — Low
Definition: Cosmetic issues, minor bugs, non-blocking annoyances.
Response time: Next sprint.
Escalation: Linear ticket. Standard prioritization.

---

## Incident Response Process

### Step 1: Declare the Incident
As soon as you suspect a SEV1 or SEV2, declare it. Do not wait to be certain. False alarms are fine — missed incidents are not. Declare by:
- Running `/incident declare` in the #incidents Slack channel
- This creates an incident channel, assigns a incident commander (IC), and notifies stakeholders

### Step 2: Assemble the Team
- **Incident Commander (IC):** Coordinates the response. Does not debug. Keeps the channel focused.
- **Technical Lead (TL):** Owns the investigation and fix. Can delegate investigation tasks.
- **Comms Lead:** Drafts customer communication. Updates status page.
- On SEV1: EM and VP Eng join automatically.

### Step 3: Communicate Early and Often
- Update the incident channel every 10 minutes with current status.
- Update the public status page (status.novatech.io) within 15 minutes of declaring a SEV1.
- Status page template: "We are investigating reports of [symptom]. We will provide an update in [X] minutes."
- Never speculate about cause in public communications.

### Step 4: Mitigate First, Fix Later
The goal is to restore service, not to find the root cause during the incident.
Common mitigation options:
- Rollback the last deployment (NovaDeploy: `novadeploy rollback --env production --service [name]`)
- Scale up affected service (`kubectl scale deployment [name] --replicas=[n]`)
- Enable feature flag to disable failing feature
- Redirect traffic away from affected region

### Step 5: Resolve and Document
- Mark the incident resolved in the incident channel when service is restored
- Update status page to "Resolved"
- Schedule a postmortem within 48 hours for all SEV1s and within 1 week for SEV2s

---

## Postmortem Process

All SEV1 incidents require a written postmortem. SEV2s require one if the incident lasted >30 minutes or affected >5 customers.

### Postmortem Template
1. **Incident summary** — 2–3 sentences. What happened and what was the customer impact?
2. **Timeline** — exact times of detection, declaration, key actions, resolution.
3. **Root cause** — what actually caused the incident (not the symptom)?
4. **Contributing factors** — what made this worse or harder to detect?
5. **What went well** — be honest and specific.
6. **What went poorly** — be honest and specific.
7. **Action items** — specific, assigned, time-bound. Each item must have an owner and a due date.

### Postmortem Culture
Postmortems are blameless. We do not name individuals as causes of incidents. We name systems, processes, and conditions. The goal is to make the system more resilient, not to assign fault.

---

## On-Call Contacts

- **Primary on-call:** Check PagerDuty for current rotation
- **Escalation path:** IC → EM → VP Engineering → CTO
- **Security incidents:** security@novatech.io (24/7 monitored) + page the security on-call
- **Customer comms:** ping #customer-success in Slack for customer-facing language
- **Status page access:** credentials in NovaVault at `production/ops/statuspage`
