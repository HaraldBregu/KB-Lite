# ADR-007: Switch from MongoDB to PostgreSQL for NovaMonitor metadata

**Status:** Accepted  
**Date:** 2023-08-14  
**Deciders:** Priya Nair (VP Eng), Marcus Webb (CTO), Dana Kim (Staff Eng, Platform), Rohan Mehta (EM, NovaMonitor)

---

## Context

NovaMonitor stores two distinct classes of data:
1. **Time-series data** (metrics, log indices, trace summaries) — stored in our custom columnar store built on Apache Parquet + object storage
2. **Metadata** (alert configs, SLO definitions, integration settings, dashboard configs, user preferences) — previously stored in MongoDB

The MongoDB deployment has caused recurring operational pain points over the past 18 months:
- 4 incidents directly attributed to MongoDB replica set failover behavior (SEV2 or above)
- Schema drift between environments (no enforced schema in MongoDB)
- Developer friction: the team writes SQL in their heads and then translates to MQL, slowing feature development
- Inconsistent transaction semantics causing subtle bugs in alert state management

The team evaluated continuing with MongoDB, migrating to PostgreSQL, and migrating to CockroachDB (for geographic distribution).

---

## Decision

Migrate all NovaMonitor metadata storage from MongoDB to PostgreSQL 15 (managed via AWS RDS).

CockroachDB was ruled out because geographic distribution of metadata is not a current requirement and the operational complexity is not justified.

---

## Consequences

### Positive
- Enforced schema via migrations (using golang-migrate) eliminates drift
- ACID transactions simplify alert state machine logic — code complexity reduced
- Team is fluent in SQL; development velocity expected to increase
- RDS managed service eliminates manual replica set management
- Better integration with our existing Terraform + RDS module ecosystem

### Negative
- One-time migration effort estimated at 6–8 weeks engineering time
- MongoDB's flexible document model was convenient for storing arbitrary integration config — we will need a JSONB column strategy for those cases
- RDS adds ~$800/month to infrastructure cost vs. self-managed MongoDB

### Neutral
- All existing MongoDB queries must be rewritten (expected, budgeted for)
- Existing API contracts with customers are unchanged (this is internal storage only)

---

## Migration Plan

Phase 1 (weeks 1–2): Schema design and migration scripts  
Phase 2 (weeks 3–4): Dual-write to MongoDB and PostgreSQL, read from MongoDB  
Phase 3 (weeks 5–6): Validate data consistency, switch reads to PostgreSQL  
Phase 4 (week 7): Stop writes to MongoDB, decommission  
Phase 5 (week 8): Buffer for issues, documentation, postmortem

---

## Alternatives Considered

**Stay on MongoDB:** Ruled out. Operational risk and developer friction are not improving.

**CockroachDB:** Ruled out. Geographic distribution is not a current requirement. Adds operational complexity with no current benefit.

**DynamoDB:** Ruled out. Team has no DynamoDB expertise, the query model does not fit our relational metadata patterns, and the cost model is less predictable.
