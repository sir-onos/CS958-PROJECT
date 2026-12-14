# ADR-003 — External Integrations and Provider Adapters

**Status:** Adapter boundary accepted; vendors deferred  
**Date:** 14 December 2026

## Context
The platform owns healthcare workflow logic and authoritative records. Video, payment execution, notifications, object storage and AI inference are specialist capabilities. UK-first contracts, data location, subprocessors, security, intended use and cost must be assessed. Earlier prototype Zoom experience and prior Nigeria-oriented Paystack discussion do not establish a UK provider choice.

## Decision
Use provider-neutral interfaces/adapters. Core domain logic must not depend directly on vendor SDKs or vendor payloads.

The platform owns appointment/consultation lifecycle, clinical records/provenance, local invoice/payment-status records, notification intent/rules and authorisation/consent. Providers may deliver video, payment processing, email/SMS/push, object storage and AI inference.

### Video
Do not build conferencing from scratch for Release 1. Evaluate managed meeting or embedded SDK behind a `VideoProvider` interface. Assess UK data processing/location, contracts, healthcare suitability, short-lived credentials, participant access, recording defaults, retention, subprocessors, availability, exit options and cost. No recording/transcription by default. Provider assurance or a BAA does not establish UK compliance.

### Payments and billing
Build a thin local domain for invoices, payment references/status, refunds and reconciliation. Payment execution uses a `PaymentProvider` interface. Do not lock Stripe or Paystack now. Select a UK-appropriate provider after confirming eligibility, terms, fees, settlement, refunds, data handling and support. Nigeria may require a different provider and separate assessment.

### Notifications and storage
Own notification orchestration and delivery state; providers deliver messages. Do not include sensitive clinical details in ordinary email/SMS/push. Provider acceptance is not proof of receipt. Define access, encryption, scanning where appropriate, retention, deletion, backup and audit before real clinical documents are stored externally.

### AI
Keep AI in a dedicated subsystem/boundary, preferably Python for AI/ML workloads. Core workflows work when AI is unavailable. Preserve provenance/model version, validate outputs and require human review before clinical write-back. Enforce access at retrieval time.

## Adapter contract
Define versioned request/response and error contracts, timeouts, bounded retries, idempotency, correlation IDs, health reporting, secret rotation, data minimisation, provider mapping, contract/sandbox tests and fallback/manual procedure. Do not create empty abstractions for integrations not yet needed.

## Deferred
Specific vendors, multi-provider routing and active-active integration. Select when a real workflow needs the integration.
