# System Architecture Document (Arc42 + C4 Model)

> Rule: All 12 Arc42 sections and C4 Levels 1–3 must be completed before advancing to `TASKS`.

## 1. Introduction and Goals
- **Requirements Overview:** Summary of core functional & quality goals from `01_SRS_ISO29148.md`.
- **Quality Goals (Top 3–5 Ranked):** e.g., Reliability, Usability, Performance, Security.
- **Stakeholders:** Roles, expectations, and decision authority.

## 2. Architecture Constraints
- Technical, organizational, security, and operational constraints governing implementation.

## 3. System Scope and Context *(Includes C4 Level 1: System Context)*
- **Business Context:** Users, roles, and external interactions.
- **Technical Context:** External systems, APIs, protocols, and data exchanges.
- **C4 Level 1 — System Context Diagram (Mermaid):**
```mermaid
C4Context
  title System Context Diagram
  %% Populate Person(...) and System(...) and Rel(...) here
```

## 4. Solution Strategy
- Fundamental architectural decisions and how they satisfy quality goals and constraints.

## 5. Building Block View *(Includes C4 Level 2: Containers & C4 Level 3: Components)*
- **C4 Level 2 — Container Diagram (Mermaid):** (Applications, web/mobile frontends, APIs/services, databases, file storage)
```mermaid
C4Container
  title Container Diagram
  %% Populate Container(...) and Rel(...) here
```
- **C4 Level 3 — Component / Module Inventory:**
  - **Core / Engine Layer:** Shared foundational modules (config, auth/session, data access, error handling, domain engine/state).
  - **Feature Modules:** Isolated modules per domain capability, with explicit allowed/forbidden cross-module imports.

## 6. Runtime View *(Includes C4 Level 3 Component Interactions & UML Sequence Diagrams)*
- Key runtime scenarios, state transitions, and failure/retry paths.
- **UML Sequence Diagrams (Mermaid):**
```mermaid
sequenceDiagram
  autonumber
  %% Populate participant and interaction steps for critical flows
```

## 7. Deployment View
- Infrastructure topology, environments (`local`, `staging`, `production`), CI/CD, and runtime configuration.

## 8. Crosscutting Concepts
- **UI / Screen & State Contract:** Every screen/route, inputs/actions, and explicit behavior for **Empty**, **Loading**, **Populated**, and **Error** states.
- **Data Model & Schema:** Entities, fields, types, keys, indexes, constraints, and migrations.
- **Error Handling & Logging:** Error taxonomy, user-facing messages, retry rules, observability.
- **Security & Access Control:** Auth flow, RBAC checks, input validation, secrets handling.

## 9. Architecture Decisions (ADRs)
- Concise records of major technical choices: **Context**, **Decision**, **Consequences (Pros/Cons/Trade-offs)**.

## 10. Quality Requirements
- Quality tree and measurable scenarios/thresholds tied to Section 1 & SRS Section 3.3.

## 11. Risks and Technical Debt
- Known technical risks, mitigations, and intentional shortcuts tracked for later resolution.

## 12. Glossary
- Domain and technical terms used consistently across code, specs, and backlog tickets.
