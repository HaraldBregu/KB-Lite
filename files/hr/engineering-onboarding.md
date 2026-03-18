# Engineering Onboarding Guide

Welcome to NovaTech. This guide covers your first 90 days as an engineer. Your manager will go through this with you in your first week, but it's here as a reference throughout.

---

## Week 1: Get Set Up

### Day 1 Checklist
- [ ] Collect your MacBook from IT (Slack IT-helpdesk if not ready)
- [ ] Set up Okta (you'll get an email invite from okta@novatech.io)
- [ ] Enable FileVault disk encryption (System Settings → Privacy & Security)
- [ ] Install Tailscale (download from tailscale.com, authenticate via Okta)
- [ ] Install 1Password (invite from 1password@novatech.io)
- [ ] Join Slack (invite from your manager)
- [ ] Set up your NovaTech GitHub account (request access in #it-access)
- [ ] Read the Security Policy (in Notion, linked from the engineering wiki)

### Essential Slack Channels
- `#engineering` — company-wide engineering announcements
- `#[your-team-name]` — your team's main channel
- `#incidents` — all production incidents
- `#deployments` — automated deployment notifications
- `#tech-talk` — links, papers, discussion
- `#random` — everything else

### Key Tools
| Tool | Purpose | Access via |
|---|---|---|
| Linear | Project management | Okta SSO |
| Notion | Internal wiki | Okta SSO |
| GitHub | Code + PRs | GitHub org invite |
| Datadog | Legacy monitoring (being migrated to NovaMonitor) | Okta SSO |
| NovaMonitor | Primary observability (production) | Okta SSO |
| PagerDuty | On-call alerts | Okta SSO |
| Figma | Design files | Okta SSO |
| Retool | Internal tooling dashboards | Okta SSO |

---

## Weeks 1–2: Learn the Codebase

### Repositories to Start With
All repos are in the `novatech-io` GitHub organization. Your team's primary repos will be pointed out by your manager. General repos everyone should know:

- `novatech-io/platform-infra` — Terraform modules for all infrastructure
- `novatech-io/shared-libraries` — internal TypeScript and Go libraries
- `novatech-io/runbooks` — operational runbooks for each service
- `novatech-io/adr` — Architecture Decision Records (all historical context lives here)

### Setting Up Local Dev
Each service has a `CONTRIBUTING.md` with setup instructions. Common pattern:
```bash
# Most services
brew install volta          # Node version manager
brew install go@1.22        # If the service is in Go
brew install docker         # For local service dependencies

git clone git@github.com:novatech-io/[service-name]
cd [service-name]
cp .env.example .env.local  # Fill in with values from NovaVault (dev namespace)
make setup                  # Installs deps and runs initial setup
make dev                    # Starts the service locally
```

Credentials for `.env.local` files are always in NovaVault under the `development/` namespace. Ask your manager or team lead for access on day one.

### Understanding the Architecture
Start by reading these ADRs in order (in the `novatech-io/adr` repo):
- ADR-001: Service mesh adoption
- ADR-003: Event-driven architecture for NovaMonitor ingestion
- ADR-007: PostgreSQL migration for NovaMonitor metadata

Then spend time in the architecture section of Notion: **Engineering Wiki → Architecture → System Overview**.

---

## Weeks 2–4: Your First Contribution

Your manager will assign you a starter ticket — something real but well-scoped. This is intentional. We want your first PR to ship to production, not sit in a branch forever.

### PR Process
1. Create a branch from `main` (branch naming: `[initials]/[linear-ticket-id]-[short-description]`)
2. Open a draft PR early — we value feedback loops over perfect first drafts
3. Assign 2 reviewers (one from your team, one optional peer reviewer)
4. All PRs require passing CI (tests + lint + type-check)
5. At least 1 approval required to merge. 2 approvals required for changes to shared libraries or infrastructure.
6. Merge via squash-and-merge (we keep a clean main branch history)
7. NovaDeploy deploys to staging automatically on merge. Production requires manual promotion via the NovaDeploy dashboard.

### Writing Good PRs
- Keep PRs small. Under 400 lines changed is ideal. Over 1000 lines means split it.
- PR description should answer: What does this do? Why? How do I test it? Are there any risks?
- Link to the Linear ticket in the PR description.
- If you're changing a public API or SDK behavior, update the CHANGELOG.md.

---

## Days 30–90: Grow Your Impact

By day 30, you should have at least one merged PR in production.

By day 60, you should be:
- Participating meaningfully in code reviews
- Leading your own tickets without waiting to be assigned
- Starting to understand the on-call rotation (you'll join at day 90)

By day 90, you should be:
- Comfortable with the codebase relevant to your team
- Participating in planning and estimation
- On the on-call rotation
- Having a conversation with your manager about your first 90-day review

### Your Manager's Role
Your manager's job is not to tell you what to do. Their job is to ensure you have context, unblock you when you're stuck, and give you honest feedback. If you're blocked for more than half a day, that's a signal to reach out — not to keep pushing alone.

1:1s with your manager are weekly for your first 3 months. Bring topics. Don't wait to be asked.

---

## Resources

- **Notion Engineering Wiki** — start here for anything not in this doc
- **#onboarding-questions** — Slack channel for any question you're embarrassed to ask elsewhere (no such thing)
- **Your onboarding buddy** — every new engineer is paired with a buddy on their team for the first month. They're your go-to for day-to-day questions.
- **HR questions** — hr@novatech.io or DM the HR team in Slack
