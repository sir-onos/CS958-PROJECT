# Architecture Decision Register — Telemedicine Platform V2

**Status:** Working register  
**Baseline:** V2.2  
**Rule:** An ADR records a decision and its reasoning. Change an accepted decision through a documented review; do not silently contradict it in code.

## ADR-001 — Core application architecture

**Status:** Agreed baseline  
**Decision:** Use a TypeScript modular monolith for core transactional healthcare workflows, with nine domain modules and explicit data ownership.  
**Rationale:** A modular monolith supports coherent transactions and simpler operations while maintaining boundaries that can support future extraction.  
**Alternatives considered:** Immediate microservices for every domain; a single unstructured monolith.  
**Consequences:** Enforce module interfaces and table ownership. Service extraction is not guaranteed and must be assessed against shared database dependencies and transactions.

## ADR-002 — Authoritative persistence

**Status:** Agreed baseline  
**Decision:** PostgreSQL is the target authoritative transactional store for core platform data.  
**Rationale:** Relational constraints, ACID transactions and mature operational tooling fit core scheduling and clinical workflows.  
**Consequences:** Audit legacy MongoDB/PostgreSQL/SQLite usage before migration. Define identifier mapping, reconciliation and rollback. Optional extensions require demonstrated need.

## ADR-003 — Client ecosystem

**Status:** Agreed baseline  
**Decision:** Start with one web application containing patient, clinician and admin route areas. Design mobile-first and API-first. Consider a React Native/Expo patient app later, using shared contracts and the same backend API.  
**Consequences:** Avoid splitting deployables prematurely. Offline caching must be risk-based; no assumption that browser storage is secure.

## ADR-004 — Regional deployment and tenancy

**Status:** Direction agreed; design details open  
**Decision:** Design toward regional deployment cells and tenant isolation where commercial, residency, latency or operational requirements justify them.  
**Consequences:** Do not claim data residency or compliance from architecture diagrams alone. Define tenant boundaries, regional data flows and cross-border transfer controls before deployment.

## ADR-005 — Messaging and events

**Status:** Agreed baseline  
**Decision:** Implement a PostgreSQL transactional outbox and worker first. Introduce Redpanda/Kafka later as an event relay/streaming layer when justified.  
**Rationale:** The outbox addresses the dual-write problem without making a broker a core runtime dependency.  
**Consequences:** At-least-once delivery; consumers must be idempotent. Include retries, dead-letter handling, schema versioning and reconciliation. No exactly-once business-processing claims.

## ADR-006 — Rust services

**Status:** Agreed direction; workload details open  
**Decision:** Use Rust selectively for edge synchronisation, offline mutation processing and telemetry ingestion where it adds value and provides a deliberate learning opportunity.  
**Consequences:** Services remain independently buildable and contract-driven. Do not rewrite core business logic in Rust without a separate ADR and evidence.

## ADR-007 — AI subsystem

**Status:** Agreed baseline  
**Decision:** Build a separate Python/FastAPI AI gateway and evaluation subsystem. Keep model/provider calls out of core domain modules.  
**Consequences:** AI is optional to core operation. Human review is required before AI-generated clinical content is committed. Track provenance and evaluate outputs.

## ADR-008 — FHIR interoperability

**Status:** Agreed direction; profiles open  
**Decision:** Introduce a FHIR R4 mapping and validation layer for interoperability. Keep internal domain models, FHIR resources and API/event contracts distinct.  
**Consequences:** Select implementation guides and profiles based on target jurisdiction and integration partners. FHIR conformance is not clinical validation.

## ADR-009 — Offline resilience and conflict handling

**Status:** Agreed baseline  
**Decision:** Use versioned, idempotent offline mutations and explicit sync states. Use HLC only as an ordering aid. Clinical conflicts require domain-specific human reconciliation.  
**Consequences:** No blanket last-write-wins for clinical records. Device security, revocation, key management and retention are mandatory design concerns.

## ADR-010 — Billing and payment foundations

**Status:** Agreed baseline; commercial model open  
**Decision:** Include a Billing domain with configurable service catalogue, pricing, invoices, payments, payment attempts and refunds. Defer advanced accounting and payout complexity.  
**Consequences:** Keep billing, payment processing and accounting distinct. Use a provider abstraction and verified server-side webhooks. Never store raw card data.

## ADR-011 — Security, privacy and clinical safety

**Status:** Agreed baseline; formal scope open  
**Decision:** Design for strong identity, least privilege, audit integrity, encryption, threat modelling, privacy governance and applicable clinical safety standards.  
**Consequences:** Assess UK GDPR, NDPA, HIPAA where applicable, NHS DTAC, DCB0129 and DCB0160 separately. Do not claim compliance without evidence.

## ADR-012 — DevOps and deployment progression

**Status:** Agreed baseline  
**Decision:** Progress from local Docker Compose to a cloud pilot, then to Kubernetes/Terraform and regional deployment only as requirements mature. Use OpenTelemetry-compatible observability.  
**Consequences:** Avoid premature production infrastructure. Define and test RPO/RTO, backup restoration and operational procedures before making availability claims.

## Open decisions to resolve after the legacy audit

1. Backend framework and exact runtime version.
2. Frontend framework/version and whether the existing app is retained or migrated.
3. Monorepo tooling and package manager versions.
4. Exact database schema and migration strategy.
5. Authentication protocol/provider and session design.
6. Tenant model and regional deployment boundaries.
7. FHIR implementation guides and profiles.
8. Video, messaging, email and object-storage providers.
9. Payment provider eligibility and initial commercial model.
10. AI provider, hosting model, privacy terms and intended-purpose classification.
11. Offline scope by user role and data type.
12. Observability stack and retention.
13. Backup, RPO/RTO and disaster-recovery targets.
14. Jurisdiction-specific legal, privacy and clinical safety scope.

## ADR change template

For each future decision, record:

- **ID and title**
- **Status:** proposed / accepted / superseded / rejected
- **Context and problem**
- **Decision**
- **Alternatives considered**
- **Consequences and trade-offs**
- **Security/privacy/clinical safety impact**
- **Implementation and verification evidence**
- **Date and reviewers**
