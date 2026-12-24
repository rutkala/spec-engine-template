# Assembly line for data platforms: architecture (change to `../assembly-line/02_ARCH.md`)

Gate 2 (PLAN), approved by the owner 2026-12-24. Requirements: `01_SRS.md`. Everything the assembly line's architecture says
stays unless named here. **P** = proposed by the architect; approving this document approves it.

## 1. The test storage (DFR-001, DFR-005)
**P-D1. The test storage lives inside the check job and is thrown away after it.** The job starts an S3-compatible
store and an Iceberg REST catalog, loads the sample files, and runs the change against them. The product's code is
pointed at them with the same settings it uses in production.

Why not a second bucket in the Cloudflare account: a Cloudflare token that can write an R2 Data Catalog needs an
admin permission that is not limited to one bucket ([docs](https://developers.cloudflare.com/r2/api/tokens/), read
24 Dec 2026), so it could reach production. With P-D1 the job holds no secret at all, costs nothing and adds no
catalog requests.

```mermaid
flowchart LR
  subgraph Job[check job, no secrets]
    S[Sample files] --> T[(Local store and catalog)]
    C[Changed code] <--> T
    T --> K[Scenario and data checks]
  end
  K -->|pass| M[Merge gate]
  M --> R[Release job: start the source's production run, read the result]
  R --> P[(Production)]
```

**P-D2. Samples.** `.assembly/samples/<source>/` holds a few small real files per source and a note of where and
when they were taken. The product repository is public, so only sources whose licence allows republishing get a
committed sample. A source without one cannot be proven: its changes wait for the owner.

## 2. Components
| Component | Change for data platforms | Secrets |
| :--- | :--- | :--- |
| ready | Also requires a sample for each source the ticket touches, else the ticket is marked "owner merges" | app |
| checker | Starts the test storage; runs the repo's checks, one check per scenario (DFR-002) and the data checks of the touched models and everything built from them (DFR-003) | none |
| merge gate | Also asks the owner when the change loses data (P-D3) | app |
| release | Instead of a web preview: starts the affected source's production run, waits, reads the result (DFR-006); on failure reverts the merge | workflow start only |
| runner (new) | Runs a ticket with no code after the owner approves it (DFR-007) | workflow start only |

**P-D3. "Deletes or rewrites data" is decided by comparing runs (DFR-008).** The checker runs `main` and then the
change on the same samples and compares tables. A table, column or row that disappears, or a stored value that
changes, waits for the owner. So do changes to the paths the repo lists as deleting data. If the comparison cannot
run, the owner decides.

**P-D4. A ticket with no code names one workflow and its inputs.** Only workflows on the repo's allow list can be
started. Anything else, such as an account setting, stays the owner's own task. This is narrower than DFR-007.

**P-D5. Cost (DFR-004).** Test runs make no billed requests. Production runs started by the line are refused by the
platform's existing limit like any other run.

## 3. Repo config
`.assembly/config.json` gains: `kind: "data"`, the check commands, how to point the code at the test storage, the
source a changed path belongs to, the deleting paths, and the allow list.

## 4. Decisions
| Id | Decision | Consequence |
| :--- | :--- | :--- |
| P-D1 | Throwaway storage in the job | No new account, bucket or cost. Cloudflare-only behaviour (rate limits, its catalog's quirks) is first seen in production |
| P-D2 | Samples committed only where the licence allows | Some sources need the owner to merge |
| P-D3 | Compare runs to find data loss | Slower checks; loss that only real data shows is not found |
| P-D4 | Allow list for no-code tickets | Some owner tasks remain |

## 5. Risks
- **Not yet proven:** that zohelo's loaders and dbt build run against a local store and catalog. This is the first
  thing to build. If it fails, the design comes back to the owner before anything else is built.
- **Small samples** miss format changes and faults that depend on volume (memory, request limits).
- **Product changes needed:** zohelo-data must accept a plain-HTTP local store, and its rule against tests must allow
  the line's checks. Both go through the owner.

## 6. Build order
1. Prove P-D1 on one source (spike). 2. Samples and config for that source. 3. Checker. 4. Compare runs.
5. Release and revert. 6. No-code runner. The assembly line's own unfinished tickets and the owner's setup tickets
(SET-001 to SET-003) come before the line can run at all.
