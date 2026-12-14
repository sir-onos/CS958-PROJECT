# Engineering Learning Log — Telemedicine Platform V2

**Purpose:** Record the technologies and engineering concepts deliberately explored during the redevelopment. Learning objectives are important, but they must remain connected to product needs and measurable outcomes.

## 1. Learning principles

- Learn by implementing a bounded, useful capability.
- Keep experiments isolated from core clinical workflows.
- Record why a technology is appropriate and what alternatives were considered.
- Benchmark before making performance claims.
- Distinguish a learning prototype from a supported production component.
- Capture what was learned, what failed and what should change.

## 2. Technology workstreams

| Technology / area | Intended use | Learning objective | Gate before adoption |
|---|---|---|---|
| Java / Spring Boot | Core API and domain modules | Domain modelling, transactions, modular architecture, security and testing | Core tests, enforced module boundaries and maintainability |
| TypeScript / React | Web client and shared frontend contracts | Strict typing, component architecture and API integration | Accessible role-based workflows and contract alignment |
| React / PWA | Patient, clinician and admin web experience | Responsive and role-based client architecture | Usability, accessibility and security review |
| PostgreSQL | Authoritative transactional store | Relational modelling, constraints, transactions, migrations | Data model review and migration tests |
| OpenAPI / Zod | API and runtime contracts | Contract-first design and validation | Contract consistency and generated-client checks |
| Transactional outbox | Durable async event publication | Dual-write avoidance and idempotent processing | Failure/retry and duplicate-event tests |
| Redpanda / Kafka | Event streaming at a later stage | Partitions, consumer groups, retention and replay | Demonstrated throughput/integration need |
| Python / FastAPI | AI gateway and evaluation | Provider abstraction, RAG, structured output and evaluation | Privacy, human review and quality evaluation |
| Rust / Tokio / Axum / SQLx | Edge sync and telemetry | Async systems, memory safety and service design | Workload benchmark and operational justification |
| FHIR R4 | Interoperability mapping | Resource modelling and profile validation | Target implementation guide and partner requirements |
| Docker Compose | Local development | Reproducible dependencies and developer onboarding | Clean-checkout reproducibility |
| Kubernetes / Terraform | Later cloud/edge operations | Orchestration and infrastructure as code | Operational requirements and deployment evidence |
| OpenTelemetry | Observability | Traces, metrics and logs across boundaries | Useful dashboards, alerts and privacy-safe telemetry |

## 3. Experiment record template

### Experiment: [name]

- **Date:**
- **Question/hypothesis:**
- **Product problem addressed:**
- **Technology and version:**
- **Scope:**
- **Alternative considered:**
- **Implementation location:**
- **Test workload/data:**
- **Results/evidence:**
- **Failure modes observed:**
- **Security/privacy/clinical implications:**
- **Decision:** adopt / defer / reject / continue experiment
- **Follow-up:**

## 4. Suggested initial learning sequence

1. Java/Spring Boot backend foundations and React/TypeScript client engineering.
2. PostgreSQL schema design, transactions and migrations.
3. Modular monolith boundaries and API contracts.
4. Outbox, idempotency and reliable background processing.
5. Authentication, authorisation and audit design.
6. FHIR mapping and validation.
7. Python AI gateway and evaluation.
8. Rust edge synchronisation and conflict handling.
9. Event streaming with Redpanda/Kafka.
10. Cloud deployment, observability and infrastructure as code.

This sequence is a learning guide, not a requirement to wait until one topic is mastered before making product progress.
